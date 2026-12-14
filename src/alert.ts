type Device = { ring(): void; silence(): void }

export function createAlert(device: Device): (timeUp: boolean) => void {
  let ringing = false
  return (timeUp) => {
    if (timeUp === ringing) return
    ringing = timeUp
    if (timeUp) device.ring()
    else device.silence()
  }
}

const beeps = 3
const beepMs = 250
const gapMs = 150

export function phoneDevice(): Device & { unlock(): void } {
  let audio: AudioContext | undefined
  let buzzer: OscillatorNode | undefined
  return {
    // Browsers only allow sound once a tap has started the audio.
    unlock() {
      try {
        audio ??= new AudioContext()
        if (audio.state !== 'running') void audio.resume()
      } catch {
        // No audio costs the sound, never the tap.
      }
    },
    ring() {
      navigator.vibrate?.([beepMs, gapMs, beepMs, gapMs, beepMs])
      if (!audio) return
      buzzer = audio.createOscillator()
      buzzer.type = 'square'
      buzzer.frequency.value = 880
      const volume = audio.createGain()
      volume.gain.value = 0
      for (let beep = 0; beep < beeps; beep++) {
        const start = audio.currentTime + (beep * (beepMs + gapMs)) / 1000
        volume.gain.setValueAtTime(1, start)
        volume.gain.setValueAtTime(0, start + beepMs / 1000)
      }
      buzzer.connect(volume).connect(audio.destination)
      buzzer.start()
      buzzer.stop(audio.currentTime + (beeps * (beepMs + gapMs)) / 1000)
    },
    silence() {
      navigator.vibrate?.(0)
      buzzer?.stop()
      buzzer = undefined
    },
  }
}
