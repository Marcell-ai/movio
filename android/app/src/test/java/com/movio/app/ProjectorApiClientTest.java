package com.movio.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.fail;

import org.junit.Test;

public class ProjectorApiClientTest {
    @Test
    public void acceptsPrivateIpv4AndNormalizesOctets() {
        assertEquals("192.168.1.50", ProjectorApiClient.validatePrivateIpv4("192.168.001.050"));
        assertEquals("10.0.0.12", ProjectorApiClient.validatePrivateIpv4("10.0.0.12"));
        assertEquals("172.31.0.1", ProjectorApiClient.validatePrivateIpv4("172.31.0.1"));
    }

    @Test
    public void rejectsPublicAndMalformedAddresses() {
        assertInvalidAddress("8.8.8.8");
        assertInvalidAddress("172.32.0.1");
        assertInvalidAddress("192.168.1.256");
        assertInvalidAddress("projector.local");
    }

    private void assertInvalidAddress(String address) {
        try {
            ProjectorApiClient.validatePrivateIpv4(address);
            fail("Expected private IPv4 validation to reject " + address);
        } catch (IllegalArgumentException expected) {
            // Expected for addresses outside the supported private IPv4 ranges.
        }
    }
}
