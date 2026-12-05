package com.chaabi.app.frida

import android.os.Debug
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap
import java.io.BufferedReader
import java.io.File
import java.io.FileReader
import java.net.InetSocketAddress
import java.net.Socket
import java.util.Locale
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Frida / hooking heuristics shared by the TurboModule implementation.
 * Does not perform root/jailbreak checks.
 */
object FridaDetectionEngine {

  private const val SOCKET_TIMEOUT_MS = 200

  private val FRIDA_PORTS = intArrayOf(27042, 27043)

  private val PROCESS_MARKERS = arrayOf(
    "frida",
    "frida-server",
    "gum-js-loop",
    "gmain",
    "gadget",
    "linjector",
  )

  private val MAP_MARKERS = arrayOf(
    "frida",
    "gum-js",
    "gadget",
    "linjector",
    "re.frida",
  )

  private val THREAD_MARKERS = arrayOf(
    "gum-js-loop",
    "gmain",
    "frida",
  )

  fun runChecks(): WritableMap {
    val details = mutableListOf<String>()
    val fridaDetected = AtomicBoolean(false)

    checkFridaPorts(details, fridaDetected)
    checkSuspiciousProcesses(details, fridaDetected)
    checkMemoryMaps(details, fridaDetected)
    checkThreadNames(details, fridaDetected)
    checkDebuggerSignals(details)

    val result = Arguments.createMap()
    result.putBoolean("detected", fridaDetected.get())
    result.putString("platform", "android")
    result.putArray("details", stringListToWritableArray(details))
    return result
  }

  private fun checkFridaPorts(details: MutableList<String>, fridaDetected: AtomicBoolean) {
    for (port in FRIDA_PORTS) {
      if (isLocalPortOpen(port, SOCKET_TIMEOUT_MS)) {
        markFrida(details, fridaDetected, "Frida port open: 127.0.0.1:$port")
      }
    }
  }

  private fun isLocalPortOpen(port: Int, timeoutMs: Int): Boolean {
    return try {
      Socket().use { socket ->
        socket.connect(InetSocketAddress("127.0.0.1", port), timeoutMs)
        true
      }
    } catch (_: Exception) {
      false
    }
  }

  private fun checkSuspiciousProcesses(details: MutableList<String>, fridaDetected: AtomicBoolean) {
    val entries = File("/proc").listFiles() ?: return

    for (entry in entries) {
      if (!entry.isDirectory) continue
      val pid = entry.name
      if (pid.isEmpty() || !pid.all { it.isDigit() }) continue

      try {
        val cmdline = readFileSafe(File(entry, "cmdline"))?.replace('\u0000', ' ')
        val comm = readFileSafe(File(entry, "comm"))

        val haystack = buildString {
          cmdline?.let { append(it).append(' ') }
          comm?.let { append(it) }
        }.lowercase(Locale.US)

        if (haystack.isEmpty()) continue

        for (marker in PROCESS_MARKERS) {
          if (haystack.contains(marker)) {
            markFrida(
              details,
              fridaDetected,
              "Suspicious process (pid=$pid): matched \"$marker\"",
            )
            break
          }
        }
      } catch (_: Exception) {
        // Ignore unreadable /proc entries.
      }
    }
  }

  private fun checkMemoryMaps(details: MutableList<String>, fridaDetected: AtomicBoolean) {
    val maps = readFileSafe(File("/proc/self/maps")) ?: return
    val lower = maps.lowercase(Locale.US)

    for (marker in MAP_MARKERS) {
      if (lower.contains(marker)) {
        markFrida(details, fridaDetected, "Memory map match: \"$marker\"")
      }
    }
  }

  private fun checkThreadNames(details: MutableList<String>, fridaDetected: AtomicBoolean) {
    val tasks = File("/proc/self/task").listFiles() ?: return

    for (task in tasks) {
      try {
        val status = readFileSafe(File(task, "status"))
        val comm = readFileSafe(File(task, "comm"))
        val haystack = buildString {
          status?.let { append(it).append('\n') }
          comm?.let { append(it) }
        }.lowercase(Locale.US)

        if (haystack.isEmpty()) continue

        for (marker in THREAD_MARKERS) {
          if (haystack.contains(marker)) {
            markFrida(
              details,
              fridaDetected,
              "Thread/task match (tid=${task.name}): \"$marker\"",
            )
            break
          }
        }
      } catch (_: Exception) {
        // Ignore unreadable task entries.
      }
    }
  }

  private fun checkDebuggerSignals(details: MutableList<String>) {
    try {
      if (Debug.isDebuggerConnected()) {
        details.add("Debugger connected (Android Debug API)")
      }
      if (Debug.waitingForDebugger()) {
        details.add("Waiting for debugger (Android Debug API)")
      }
    } catch (_: Exception) {
      // Ignore.
    }
  }

  private fun readFileSafe(file: File): String? {
    if (!file.exists() || !file.canRead()) return null
    return try {
      BufferedReader(FileReader(file)).use { it.readText() }
    } catch (_: Exception) {
      null
    }
  }

  private fun markFrida(
    details: MutableList<String>,
    fridaDetected: AtomicBoolean,
    message: String,
  ) {
    fridaDetected.set(true)
    details.add(message)
  }

  private fun stringListToWritableArray(items: List<String>): WritableArray {
    val array = Arguments.createArray()
    for (item in items) {
      array.pushString(item)
    }
    return array
  }
}
