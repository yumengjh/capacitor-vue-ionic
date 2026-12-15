package com.example.ionicstarter;

import android.content.res.Configuration;
import android.graphics.Color;
import android.view.View;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SystemBarBackdrop")
public class SystemBarBackdrop extends Plugin {
    private Integer backgroundColor;

    @PluginMethod
    public void setColor(PluginCall call) {
        String color = call.getString("color", "");
        // The CSS minifier can shorten a six-digit theme color to three digits.
        if (color.startsWith("#") && color.length() == 4) {
            color = "#" + color.substring(1).replaceAll("(.)", "$1$1");
        }
        int parsedColor;
        try {
            parsedColor = Color.parseColor(color);
        } catch (IllegalArgumentException exception) {
            call.reject("Invalid system bar background color.", exception);
            return;
        }

        getBridge().executeOnMainThread(() -> {
            backgroundColor = parsedColor;
            getActivity().getWindow().getDecorView().setBackgroundColor(parsedColor);
            call.resolve();
        });
    }

    @Override
    protected void handleOnConfigurationChanged(Configuration configuration) {
        View decor = getActivity().getWindow().getDecorView();
        // SystemBars reapplies the window theme background during the same callback.
        decor.post(() -> {
            if (backgroundColor != null) {
                decor.setBackgroundColor(backgroundColor);
            }
        });
    }
}
