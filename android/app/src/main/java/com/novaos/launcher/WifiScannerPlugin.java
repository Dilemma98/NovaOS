
package com.novaos.launcher;

import android.Manifest;
import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.wifi.WifiManager;
import android.net.wifi.ScanResult;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiNetworkSuggestion;
import android.provider.Settings;

import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.getcapacitor.annotation.ActivityCallback;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;

import java.util.ArrayList;
import java.util.List;

@CapacitorPlugin(
    name = "WifiScanner",
    permissions = {
        @Permission(
            alias = "location",
            strings = { Manifest.permission.ACCESS_FINE_LOCATION }
        )
    }
)
public class WifiScannerPlugin extends Plugin {

    // Requests to add a selected Wi-Fi network
    @PluginMethod
    public void connectToNetwork(PluginCall call) {
        if (android.os.Build.VERSION.SDK_INT < android.os.Build.VERSION_CODES.R) {
            call.unavailable("Wi-Fi network setup requires Android 11 or later.");
            return;
        }

        String ssid = call.getString("ssid");
        String password = call.getString("password");
        String security = call.getString("security", "WPA2");

        if (ssid == null || ssid.trim().isEmpty()) {
            call.reject("Network name is missing.");
            return;
        }

        try {
            WifiNetworkSuggestion.Builder builder =
                new WifiNetworkSuggestion.Builder()
                    .setSsid(ssid);

            switch (security) {
                case "OPEN":
                    break;

                case "WPA3":
                    if (password == null || password.isEmpty()) {
                        call.reject("A password is required.");
                        return;
                    }

                    builder.setWpa3Passphrase(password);
                    break;

                case "WPA2":
                    if (password == null || password.isEmpty()) {
                        call.reject("A password is required.");
                        return;
                    }

                    builder.setWpa2Passphrase(password);
                    break;

                default:
                    call.reject("This Wi-Fi security type is not supported yet.");
                    return;
            }

            ArrayList<WifiNetworkSuggestion> suggestions = new ArrayList<>();
            suggestions.add(builder.build());

            Intent intent = new Intent(Settings.ACTION_WIFI_ADD_NETWORKS);
            intent.putParcelableArrayListExtra(
                Settings.EXTRA_WIFI_NETWORK_LIST,
                suggestions
            );

            startActivityForResult(call, intent, "wifiNetworkResult");

        } catch (Exception error) {
            call.reject("Could not prepare Wi-Fi connection.", error);
        }
    }

    // Handles Android's Wi-Fi approval result
    @ActivityCallback
    private void wifiNetworkResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            return;
        }

        if (result.getResultCode() != Activity.RESULT_OK) {
            call.resolve(new JSObject().put("saved", false));
            return;
        }

        Intent data = result.getData();

        if (data == null) {
            call.resolve(new JSObject().put("saved", true));
            return;
        }

        ArrayList<Integer> results = data.getIntegerArrayListExtra(
            Settings.EXTRA_WIFI_NETWORK_RESULT_LIST
        );

        if (results == null || results.isEmpty()) {
            call.resolve(new JSObject().put("saved", true));
            return;
        }

        int status = results.get(0);

        boolean saved =
            status == Settings.ADD_WIFI_RESULT_SUCCESS ||
            status == Settings.ADD_WIFI_RESULT_ALREADY_EXISTS;

        JSObject response = new JSObject();
        response.put("saved", saved);

        call.resolve(response);
    }

    @PluginMethod
    public void scanNetworks(PluginCall call) {
        if (getPermissionState("location") != com.getcapacitor.PermissionState.GRANTED) {
            requestPermissionForAlias("location", call, "locationPermissionCallback");
            return;
        }

        startWifiScan(call);
    }

    @PermissionCallback
    private void locationPermissionCallback(PluginCall call) {
        if (getPermissionState("location") == com.getcapacitor.PermissionState.GRANTED) {
            startWifiScan(call);
        } else {
            call.reject("Location permission is required to scan Wi-Fi networks.");
        }
    }

    private void startWifiScan(PluginCall call) {
        WifiManager wifiManager = (WifiManager) getContext()
            .getApplicationContext()
            .getSystemService(Context.WIFI_SERVICE);

        if (wifiManager == null || !wifiManager.isWifiEnabled()) {
            call.reject("Wi-Fi is disabled.");
            return;
        }

        BroadcastReceiver receiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                try {
                    List<ScanResult> results = wifiManager.getScanResults();
                    JSArray networks = new JSArray();

                    WifiInfo connectionInfo = wifiManager.getConnectionInfo();

                    String connectedSSID = connectionInfo != null
                        ? connectionInfo.getSSID()
                        : "";

                    if (connectedSSID != null) {
                        connectedSSID = connectedSSID.replace("\"", "");
                    }

                    for (ScanResult result : results) {
                        if (result.SSID == null || result.SSID.isEmpty()) {
                            continue;
                        }

                        String capabilities = result.capabilities.toUpperCase();

                        String security;

                        if (capabilities.contains("EAP")) {
                            security = "ENTERPRISE";
                        } else if (capabilities.contains("WEP")) {
                            security = "WEP";
                        } else if (capabilities.contains("SAE")) {
                            security = "WPA3";
                        } else if (
                            capabilities.contains("WPA") ||
                            capabilities.contains("RSN")
                        ) {
                            security = "WPA2";
                        } else {
                            security = "OPEN";
                        }

                        boolean secure = !security.equals("OPEN");
                        boolean connected = result.SSID.equals(connectedSSID);

                        JSObject network = new JSObject();
                        network.put("ssid", result.SSID);
                        network.put("signal", result.level);
                        network.put("frequency", result.frequency);
                        network.put("secure", secure);
                        network.put("security", security);
                        network.put("connected", connected);

                        networks.put(network);
                    }

                    call.resolve(new JSObject().put("networks", networks));

                } catch (Exception error) {
                    call.reject("Could not read Wi-Fi networks.", error);
                } finally {
                    try {
                        getContext().unregisterReceiver(this);
                    } catch (Exception ignored) {
                        // Receiver may already be unregistered.
                    }
                }
            }
        };

        IntentFilter filter = new IntentFilter(
            WifiManager.SCAN_RESULTS_AVAILABLE_ACTION
        );

        ContextCompat.registerReceiver(
            getContext(),
            receiver,
            filter,
            ContextCompat.RECEIVER_NOT_EXPORTED
        );

        boolean started = wifiManager.startScan();

        if (!started) {
            try {
                getContext().unregisterReceiver(receiver);
            } catch (Exception ignored) {
                // Receiver may already be unregistered.
            }

            call.reject("Wi-Fi scan could not be started. Try again later.");
        }
    }
}
