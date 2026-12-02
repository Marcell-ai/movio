package com.movio.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class ProjectorActivity extends Activity {
    private static final String MOVIO_URL = "https://movio-five.vercel.app/";
    private static final String PREFERENCES = "projector_settings";
    private static final String PROJECTOR_IP_KEY = "projector_ip";
    private static final int BACKGROUND = 0xFF101216;
    private static final int SURFACE = 0xFF242A32;
    private static final int TEXT = 0xFFF4F6F8;
    private static final int MUTED = 0xFFABB4BF;
    private static final int ACCENT = 0xFF39C6A5;

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final List<Button> controlButtons = new ArrayList<>();

    private EditText addressInput;
    private Button connectButton;
    private Button watchButton;
    private TextView statusView;
    private LinearLayout dashboard;
    private WebView movioWebView;
    private String connectedAddress;
    private boolean showingMovio;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        showImmersiveMode();
        buildDashboard();
    }

    @Override
    public void onBackPressed() {
        if (showingMovio) {
            if (movioWebView != null && movioWebView.canGoBack()) {
                movioWebView.goBack();
            } else {
                showDashboard();
            }
            return;
        }
        super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        executor.shutdownNow();
        if (movioWebView != null) {
            movioWebView.destroy();
        }
        super.onDestroy();
    }

    private void buildDashboard() {
        ScrollView scrollView = new ScrollView(this);
        scrollView.setFillViewport(true);

        dashboard = new LinearLayout(this);
        dashboard.setOrientation(LinearLayout.VERTICAL);
        dashboard.setGravity(Gravity.CENTER_HORIZONTAL);
        dashboard.setPadding(dp(36), dp(24), dp(36), dp(24));
        dashboard.setBackgroundColor(BACKGROUND);
        scrollView.addView(dashboard);

        TextView title = textView("Movio Projector", 30, TEXT);
        title.setGravity(Gravity.CENTER);
        dashboard.addView(title, matchWrap());

        TextView subtitle = textView("Projector controls and movie streaming", 16, MUTED);
        subtitle.setGravity(Gravity.CENTER);
        addSpacedView(subtitle, 8);

        LinearLayout connectionRow = new LinearLayout(this);
        connectionRow.setGravity(Gravity.CENTER_VERTICAL);
        addressInput = new EditText(this);
        addressInput.setSingleLine(true);
        addressInput.setHint("Projector private IP, e.g. 192.168.1.50");
        addressInput.setTextColor(TEXT);
        addressInput.setHintTextColor(MUTED);
        addressInput.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL);
        String savedAddress = getSharedPreferences(PREFERENCES, MODE_PRIVATE)
            .getString(PROJECTOR_IP_KEY, "");
        addressInput.setText(savedAddress);
        addressInput.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence value, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence value, int start, int before, int count) {
                if (connectedAddress != null && !connectedAddress.equals(value.toString().trim())) {
                    connectedAddress = null;
                    statusView.setText("Reconnect after changing the projector address.");
                    setBusy(false);
                }
            }

            @Override
            public void afterTextChanged(Editable value) {}
        });
        connectionRow.addView(addressInput, new LinearLayout.LayoutParams(0, dp(56), 1));

        connectButton = button("Connect", SURFACE, TEXT);
        connectButton.setOnClickListener(view -> connectToProjector());
        LinearLayout.LayoutParams connectParams = new LinearLayout.LayoutParams(dp(140), dp(56));
        connectParams.leftMargin = dp(12);
        connectionRow.addView(connectButton, connectParams);
        addSpacedView(connectionRow, 20);

        statusView = textView(
            "Enter the projector IP and connect. Controls require a supported Lumina Go API.",
            15,
            MUTED
        );
        statusView.setGravity(Gravity.CENTER);
        addSpacedView(statusView, 16);

        addControlRow("Focus −", "FOCUS_DOWN", "Focus +", "FOCUS_UP");
        addControlRow("Auto focus", "AUTO_FOCUS", "Keystone", "KEYSTONE");
        addControlRow("Volume −", "VOL_DOWN", "Volume +", "VOL_UP");
        addControlRow("Home", "NAV_HOME", "Input", "INPUT_SOURCE");

        Button powerButton = button("Power off", 0xFF6D3434, TEXT);
        powerButton.setOnClickListener(view -> confirmPowerOff());
        controlButtons.add(powerButton);
        addSpacedView(powerButton, 8);

        watchButton = button("Watch movies with Movio", ACCENT, BACKGROUND);
        watchButton.setOnClickListener(view -> openMovio());
        LinearLayout.LayoutParams watchParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            dp(58)
        );
        watchParams.topMargin = dp(20);
        dashboard.addView(watchButton, watchParams);

        setBusy(false);
        setContentView(scrollView);
        addressInput.clearFocus();
        connectButton.requestFocus();
    }

    private void connectToProjector() {
        final String address;
        try {
            address = ProjectorApiClient.validatePrivateIpv4(addressInput.getText().toString());
        } catch (IllegalArgumentException exception) {
            statusView.setText(exception.getMessage());
            return;
        }

        setBusy(true);
        statusView.setText("Checking the projector's local API…");
        executor.execute(() -> {
            try {
                JSONObject device = ProjectorApiClient.getDevice(address);
                String model = firstValue(device, "model_label", "model", "name");
                String firmware = firstValue(device, "version", "firmware");
                getSharedPreferences(PREFERENCES, MODE_PRIVATE).edit()
                    .putString(PROJECTOR_IP_KEY, address)
                    .apply();
                mainHandler.post(() -> {
                    connectedAddress = address;
                    String details = model.isEmpty() ? "Projector API detected" : model;
                    if (!firmware.isEmpty()) {
                        details += " · " + firmware;
                    }
                    statusView.setText("Connected to " + details + ".");
                    setBusy(false);
                });
            } catch (IOException | JSONException exception) {
                mainHandler.post(() -> {
                    connectedAddress = null;
                    statusView.setText("Could not connect: " + exception.getMessage());
                    setBusy(false);
                });
            }
        });
    }

    private String firstValue(JSONObject object, String... keys) {
        for (String key : keys) {
            String value = object.optString(key, "");
            if (!value.isEmpty() && !"null".equals(value)) {
                return value;
            }
        }
        return "";
    }

    private void addControlRow(String leftLabel, String leftCommand, String rightLabel, String rightCommand) {
        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.CENTER);
        Button left = commandButton(leftLabel, leftCommand);
        Button right = commandButton(rightLabel, rightCommand);
        row.addView(left, rowButtonParams());
        row.addView(right, rowButtonParams());
        addSpacedView(row, 10);
    }

    private Button commandButton(String label, String command) {
        Button control = button(label, SURFACE, TEXT);
        control.setOnClickListener(view -> sendCommand(command));
        controlButtons.add(control);
        return control;
    }

    private void sendCommand(String command) {
        if (connectedAddress == null) {
            statusView.setText("Connect to a projector before sending controls.");
            return;
        }
        setBusy(true);
        executor.execute(() -> {
            try {
                ProjectorApiClient.sendCommand(connectedAddress, command);
                mainHandler.post(() -> {
                    if ("POWER".equals(command)) {
                        connectedAddress = null;
                        statusView.setText("Power-off command sent. The projector may now be offline.");
                    } else {
                        statusView.setText("Projector command sent.");
                    }
                    setBusy(false);
                });
            } catch (IOException | IllegalArgumentException exception) {
                mainHandler.post(() -> {
                    statusView.setText("Command failed: " + exception.getMessage());
                    setBusy(false);
                });
            }
        });
    }

    private void confirmPowerOff() {
        new AlertDialog.Builder(this)
            .setTitle("Turn off projector?")
            .setMessage("This shuts the projector down. It cannot be turned back on over Wi-Fi while it is off.")
            .setNegativeButton("Cancel", null)
            .setPositiveButton("Power off", (dialog, which) -> sendCommand("POWER"))
            .show();
    }

    private void openMovio() {
        if (movioWebView == null) {
            movioWebView = new WebView(this);
            WebSettings settings = movioWebView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setMediaPlaybackRequiresUserGesture(true);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            movioWebView.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(
                    WebView view,
                    WebResourceRequest request
                ) {
                    return "http".equalsIgnoreCase(request.getUrl().getScheme());
                }

                @Override
                public void onReceivedError(
                    WebView view,
                    WebResourceRequest request,
                    WebResourceError error
                ) {
                    super.onReceivedError(view, request, error);
                    if (request.isForMainFrame()) {
                        mainHandler.post(() -> {
                            showDashboard();
                            statusView.setText("Could not load Movio: " + error.getDescription());
                        });
                    }
                }
            });
            movioWebView.setBackgroundColor(BACKGROUND);
        }
        showingMovio = true;
        setContentView(movioWebView);
        movioWebView.loadUrl(MOVIO_URL);
        showImmersiveMode();
    }

    private void showDashboard() {
        showingMovio = false;
        setContentView(dashboard.getParent() instanceof ScrollView
            ? (View) dashboard.getParent()
            : dashboard);
        showImmersiveMode();
    }

    private void setBusy(boolean value) {
        if (connectButton != null) {
            connectButton.setEnabled(!value);
        }
        if (watchButton != null) {
            watchButton.setEnabled(!value);
        }
        for (Button control : controlButtons) {
            control.setEnabled(connectedAddress != null && !value);
        }
    }

    private Button button(String label, int backgroundColor, int textColor) {
        Button button = new Button(this);
        button.setText(label);
        button.setTextColor(textColor);
        button.setTextSize(16);
        button.setBackgroundTintList(android.content.res.ColorStateList.valueOf(backgroundColor));
        button.setFocusable(true);
        button.setFocusableInTouchMode(true);
        button.setClickable(true);
        button.setOnFocusChangeListener((view, hasFocus) -> {
            button.setBackgroundTintList(android.content.res.ColorStateList.valueOf(
                hasFocus ? ACCENT : backgroundColor
            ));
            button.setTextColor(hasFocus ? BACKGROUND : textColor);
        });
        return button;
    }

    private TextView textView(String value, int sizeSp, int color) {
        TextView text = new TextView(this);
        text.setText(value);
        text.setTextColor(color);
        text.setTextSize(sizeSp);
        return text;
    }

    private void addSpacedView(View view, int topMarginDp) {
        LinearLayout.LayoutParams params = matchWrap();
        params.topMargin = dp(topMarginDp);
        dashboard.addView(view, params);
    }

    private LinearLayout.LayoutParams rowButtonParams() {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, dp(54), 1);
        params.setMargins(dp(6), 0, dp(6), 0);
        return params;
    }

    private LinearLayout.LayoutParams matchWrap() {
        return new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private void showImmersiveMode() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        );
    }
}
