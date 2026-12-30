plugins {
    id("tvbro.android.library")
    alias(libs.plugins.ksp)
}

// TV Nexus has no upstream partner credentials.
val qwantClientId = ""

android {
    namespace = "com.phlox.tvwebbrowser.common"

    defaultConfig {
        buildConfigField("String", "QWANT_CLIENT_ID", "\"$qwantClientId\"")
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.room.runtime)
    ksp(libs.androidx.room.compiler)
    implementation(libs.androidx.room.ktx)

    testImplementation(libs.junit)
}
