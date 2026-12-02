package com.movio.app;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

final class ProjectorApiClient {
    private static final int PORT = 8899;
    private static final int TIMEOUT_MS = 5000;
    private static final int MAX_RESPONSE_BYTES = 65536;
    private static final Set<String> ALLOWED_COMMANDS = new HashSet<>(Arrays.asList(
        "FOCUS_UP",
        "FOCUS_DOWN",
        "AUTO_FOCUS",
        "KEYSTONE",
        "VOL_UP",
        "VOL_DOWN",
        "NAV_HOME",
        "INPUT_SOURCE",
        "POWER"
    ));

    private ProjectorApiClient() {}

    static String validatePrivateIpv4(String address) {
        if (address == null) {
            throw new IllegalArgumentException("Enter the projector's private IPv4 address.");
        }

        String[] parts = address.trim().split("\\.", -1);
        if (parts.length != 4) {
            throw new IllegalArgumentException("Enter a private IPv4 address such as 192.168.1.50.");
        }

        int[] octets = new int[4];
        for (int i = 0; i < parts.length; i++) {
            if (parts[i].isEmpty() || !parts[i].matches("\\d{1,3}")) {
                throw new IllegalArgumentException("Enter a private IPv4 address such as 192.168.1.50.");
            }
            octets[i] = Integer.parseInt(parts[i]);
            if (octets[i] > 255) {
                throw new IllegalArgumentException("Each IPv4 address segment must be between 0 and 255.");
            }
        }

        boolean privateAddress = octets[0] == 10
            || (octets[0] == 172 && octets[1] >= 16 && octets[1] <= 31)
            || (octets[0] == 192 && octets[1] == 168);
        if (!privateAddress) {
            throw new IllegalArgumentException("Use a private LAN address (10.x.x.x, 172.16-31.x.x, or 192.168.x.x).");
        }

        return octets[0] + "." + octets[1] + "." + octets[2] + "." + octets[3];
    }

    static JSONObject getDevice(String address) throws IOException, JSONException {
        String host = validatePrivateIpv4(address);
        HttpURLConnection connection = openConnection(host, "/api/v1/device", "GET");
        try {
            String body = readSuccessfulResponse(connection);
            return new JSONObject(body);
        } finally {
            connection.disconnect();
        }
    }

    static void sendCommand(String address, String command) throws IOException {
        String host = validatePrivateIpv4(address);
        if (!ALLOWED_COMMANDS.contains(command)) {
            throw new IllegalArgumentException("This projector command is not enabled.");
        }

        HttpURLConnection connection = openConnection(host, "/api/v1/command", "POST");
        connection.setDoOutput(true);
        connection.setRequestProperty("Content-Type", "application/json; charset=utf-8");
        try {
            byte[] body = new JSONObject().put("command", command).toString()
                .getBytes(StandardCharsets.UTF_8);
            try (OutputStream output = connection.getOutputStream()) {
                output.write(body);
            }
            readSuccessfulResponse(connection);
        } catch (JSONException exception) {
            throw new IOException("Could not encode the projector command.", exception);
        } finally {
            connection.disconnect();
        }
    }

    private static HttpURLConnection openConnection(String host, String path, String method)
        throws IOException {
        URL url = new URL("http://" + host + ":" + PORT + path);
        HttpURLConnection connection = (HttpURLConnection) url.openConnection();
        connection.setRequestMethod(method);
        connection.setConnectTimeout(TIMEOUT_MS);
        connection.setReadTimeout(TIMEOUT_MS);
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        connection.setRequestProperty("Accept", "application/json");
        return connection;
    }

    private static String readSuccessfulResponse(HttpURLConnection connection) throws IOException {
        int status = connection.getResponseCode();
        InputStream responseStream = status >= 200 && status < 300
            ? connection.getInputStream()
            : connection.getErrorStream();
        String response = responseStream == null ? "" : readLimited(responseStream);
        if (status < 200 || status >= 300) {
            String detail = response.isEmpty() ? "" : ": " + response;
            throw new IOException("Projector API returned HTTP " + status + detail);
        }
        return response;
    }

    private static String readLimited(InputStream input) throws IOException {
        try (InputStream stream = input; ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[4096];
            int total = 0;
            int count;
            while ((count = stream.read(buffer)) != -1) {
                total += count;
                if (total > MAX_RESPONSE_BYTES) {
                    throw new IOException("Projector API response was too large.");
                }
                output.write(buffer, 0, count);
            }
            return new String(output.toByteArray(), StandardCharsets.UTF_8);
        }
    }
}
