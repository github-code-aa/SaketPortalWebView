import {
  StyleSheet,
  Appearance,
  StatusBar,
  Text,
  View,
  Button,
} from "react-native";
import { WebView } from "react-native-webview";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import React from "react";
import { Camera } from "expo-camera";
import * as Location from "expo-location";

export default function App() {
  const themeType = Appearance.getColorScheme();
  console.log("Current theme:", themeType);

  const [hasCameraPermission, setHasCameraPermission] = React.useState(null);
  const [hasLocationPermission, setHasLocationPermission] =
    React.useState(null);

  // Function to request either or both permissions again
  const requestPermissions = async () => {
    const { status: cameraStatus } = await Camera.getCameraPermissionsAsync();
    const { status: locationStatus } =
      await Location.getForegroundPermissionsAsync();

    if (cameraStatus !== "granted") {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasCameraPermission(status === "granted");
    } else {
      setHasCameraPermission(true);
    }

    if (locationStatus !== "granted") {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setHasLocationPermission(status === "granted");
    } else {
      setHasLocationPermission(true);
    }
  };

  React.useEffect(() => {
    requestPermissions();
  }, []);

  // Show null/loading state while checking permissions
  if (hasCameraPermission === null || hasLocationPermission === null) {
    return null;
  }

  // Show error message if both permissions denied
  if (hasCameraPermission === false || hasLocationPermission === false) {
    return (
      <View style={styles.centered}>
        <Text>No access to camera and location.</Text>
        <Button title="Try Again" onPress={requestPermissions} />
      </View>
    );
  }

  // If at least one permission is granted, render the WebView
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style={themeType === "dark" ? "light" : "dark"} />
        <WebView
          source={{ uri: "https://portal.saketindustries.com" }}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          allowFileAccess={true}
          onPermissionRequest={(event) => {
            event.nativeEvent.grant(event.nativeEvent.resources);
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    marginTop: 0,
    backgroundColor: "black",
  },
  webview: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
