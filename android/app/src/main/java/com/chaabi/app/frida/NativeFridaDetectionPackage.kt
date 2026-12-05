package com.chaabi.app.frida

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

/** Registers [NativeFridaDetectionModule] as a TurboModule. */
class NativeFridaDetectionPackage : BaseReactPackage() {
  override fun getModule(
    name: String,
    reactContext: ReactApplicationContext,
  ): NativeModule? =
    if (name == NativeFridaDetectionModule.NAME) {
      NativeFridaDetectionModule(reactContext)
    } else {
      null
    }

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider =
    ReactModuleInfoProvider {
      mapOf(
        NativeFridaDetectionModule.NAME to
          ReactModuleInfo(
            NativeFridaDetectionModule.NAME,
            NativeFridaDetectionModule.NAME,
            false,
            false,
            false,
            true,
          ),
      )
    }
}
