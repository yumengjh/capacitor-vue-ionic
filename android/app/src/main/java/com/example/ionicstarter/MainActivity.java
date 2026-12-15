package com.example.ionicstarter;

import android.os.Bundle;
import android.view.animation.DecelerateInterpolator;
import androidx.activity.EdgeToEdge;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.splashscreen.SplashScreenViewProvider;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private SplashScreenViewProvider launchScreen;
    private boolean launchReady;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen splashScreen = SplashScreen.installSplashScreen(this);
        registerPlugin(AppLaunch.class);
        registerPlugin(SystemBarBackdrop.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        splashScreen.setOnExitAnimationListener(screen -> {
            launchScreen = screen;
            dismissLaunchScreen();
        });
    }

    void finishLaunch() {
        launchReady = true;
        dismissLaunchScreen();
    }

    private void dismissLaunchScreen() {
        if (!launchReady || launchScreen == null) return;

        SplashScreenViewProvider screen = launchScreen;
        launchScreen = null;
        float lift = -5 * getResources().getDisplayMetrics().density;
        DecelerateInterpolator easing = new DecelerateInterpolator();
        screen.getIconView().animate().translationY(lift).scaleX(1.045f).scaleY(1.045f)
            .setDuration(360).setInterpolator(easing).start();
        screen.getView().animate().alpha(0f).setDuration(360).setInterpolator(easing)
            .withEndAction(screen::remove).start();
    }
}
