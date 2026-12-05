package com.chaabi.app.frida

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.chaabi.app.specs.NativeFridaDetectionSpec

/**
 * TurboModule (New Architecture) for Frida / runtime hooking detection.
 * Spec: specs/NativeFridaDetection.ts — Codegen produces [NativeFridaDetectionSpec].
 */
class NativeFridaDetectionModule(reactContext: ReactApplicationContext) :
    NativeFridaDetectionSpec(reactContext) {

  override fun getName(): String = NAME

  override fun isDetected(promise: Promise) {
    Thread {
      try {
        val result: WritableMap = FridaDetectionEngine.runChecks()
        promise.resolve(result)
      } catch (e: Exception) {
        promise.reject(ERROR_CODE, e.message, e)
      }
    }.start()
  }

  companion object {
    const val NAME = "NativeFridaDetection"
    private const val ERROR_CODE = "FRIDA_DETECTION_ERROR"
  }
}
