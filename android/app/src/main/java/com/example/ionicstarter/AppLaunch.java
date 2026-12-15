package com.example.ionicstarter;

import android.webkit.WebView;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AppLaunch")
public class AppLaunch extends Plugin {
    @PluginMethod
    public void finish(PluginCall call) {
        MainActivity activity = (MainActivity) getActivity();
        getBridge().executeOnMainThread(() -> {
            // The first Ionic page must be drawable before the native cover fades out.
            getBridge().getWebView().postVisualStateCallback(0, new WebView.VisualStateCallback() {
                @Override
                public void onComplete(long requestId) {
                    activity.finishLaunch();
                    call.resolve();
                }
            });
        });
    }
}
