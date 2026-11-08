plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.example.standbyclock"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.example.standbyclock"
        minSdk = 33
        targetSdk = 37
        versionCode = 1
        versionName = "0.1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    testOptions {
        unitTests.isIncludeAndroidResources = true
    }
    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.foundation)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.ui.tooling.preview)
    debugImplementation(libs.androidx.compose.ui.tooling)

    debugImplementation(libs.androidx.compose.ui.test.manifest)

    // Test-only: JVM unit tests + Robolectric screenshots (no emulator in CI/cloud).
    testImplementation(libs.junit)
    testImplementation(libs.robolectric)
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
}

// Robolectric normally downloads its Android runtime jar itself, which bypasses
// Gradle's repository/proxy config. Resolve it through Gradle and run offline.
// Pass -ProbolectricDepsDir=<dir> to use a pre-downloaded jar instead.
val robolectricRuntime: Configuration by configurations.creating
dependencies {
    robolectricRuntime("org.robolectric:android-all-instrumented:15-robolectric-13954326-i7")
}
val robolectricDepsOverride = providers.gradleProperty("robolectricDepsDir").orNull
val syncRobolectricRuntime by tasks.registering(Sync::class) {
    enabled = robolectricDepsOverride == null
    from(robolectricRuntime)
    into(layout.buildDirectory.dir("robolectric-deps"))
}
tasks.withType<Test>().configureEach {
    dependsOn(syncRobolectricRuntime)
    jvmArgs("--add-opens=java.base/java.io=ALL-UNNAMED")
    systemProperty("robolectric.offline", "true")
    systemProperty(
        "robolectric.dependency.dir",
        robolectricDepsOverride ?: layout.buildDirectory.dir("robolectric-deps").get().asFile.absolutePath,
    )
}
