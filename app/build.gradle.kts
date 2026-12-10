plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val buildNum = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()

android {
    namespace = "com.reigames.botaoe"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.reigames.botaoe"
        minSdk = 26
        targetSdk = 34
        versionCode = buildNum
        versionName = "1.0.$buildNum"
        ndk { abiFilters += listOf("arm64-v8a") }
    }

    signingConfigs {
        create("bot") {
            storeFile = file("botaoe.jks")
            storePassword = "botaoe123"
            keyAlias = "botaoe"
            keyPassword = "botaoe123"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("bot")
        }
        debug { signingConfig = signingConfigs.getByName("bot") }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { buildConfig = true }
    packaging { resources { excludes += setOf("META-INF/*") } }
}

dependencies {
    implementation("org.mozilla:rhino:1.7.14")
    implementation("org.opencv:opencv:4.9.0")
    implementation("com.google.mlkit:text-recognition:16.0.1")
    implementation("androidx.core:core-ktx:1.13.1")
}
