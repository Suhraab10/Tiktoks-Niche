# Trennt Musik und Stimme mit einem UVR-MDX-Net-Modell (ONNX), nur numpy + onnxruntime.
# Aufruf: python3 mdx_separate.py <modell.onnx> <mix.wav (44.1 kHz stereo)> <instrumental.wav>
import sys, wave, numpy as np, onnxruntime as ort

N_FFT, HOP, DIM_F, DIM_T = 6144, 1024, 3072, 256
CHUNK = HOP * (DIM_T - 1)
TRIM = N_FFT // 2
GEN = CHUNK - 2 * TRIM
WIN = (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N_FFT) / N_FFT)).astype(np.float32)  # periodisches Hann


def stft(x):  # x: [ch, n] -> [ch, bins, frames]; wie torch.stft(center=True, reflect)
    x = np.pad(x, ((0, 0), (N_FFT // 2, N_FFT // 2)), mode="reflect")
    n_frames = 1 + (x.shape[1] - N_FFT) // HOP
    idx = np.arange(N_FFT)[None, :] + HOP * np.arange(n_frames)[:, None]
    frames = x[:, idx] * WIN  # [ch, frames, n_fft]
    return np.fft.rfft(frames, axis=-1).transpose(0, 2, 1)


def istft(spec, length):  # spec: [ch, bins, frames]
    frames = np.fft.irfft(spec.transpose(0, 2, 1), n=N_FFT, axis=-1) * WIN
    n_frames = frames.shape[1]; total = N_FFT + HOP * (n_frames - 1)
    out = np.zeros((spec.shape[0], total), np.float64); norm = np.zeros(total)
    for f in range(n_frames):
        out[:, f * HOP:f * HOP + N_FFT] += frames[:, f]; norm[f * HOP:f * HOP + N_FFT] += WIN ** 2
    out /= np.maximum(norm, 1e-8)
    return out[:, N_FFT // 2:N_FFT // 2 + length]


def main(model, src, dst):
    w = wave.open(src); sr = w.getframerate(); ch = w.getnchannels()
    mix = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, ch).T / 32768
    n = mix.shape[1]; pad = GEN - n % GEN
    mp = np.concatenate([np.zeros((2, TRIM), np.float32), mix, np.zeros((2, pad), np.float32), np.zeros((2, TRIM), np.float32)], 1)
    sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"]); name = sess.get_inputs()[0].name
    out = []
    for i in range(0, mp.shape[1] - 2 * TRIM, GEN):
        chunk = mp[:, i:i + CHUNK]
        S = stft(chunk)[:, :DIM_F, :DIM_T]  # [2, 3072, 256]
        x = np.stack([S[0].real, S[0].imag, S[1].real, S[1].imag])[None].astype(np.float32)
        y = sess.run(None, {name: x})[0][0]
        Y = np.zeros((2, N_FFT // 2 + 1, DIM_T), np.complex64)
        Y[0, :DIM_F] = y[0] + 1j * y[1]; Y[1, :DIM_F] = y[2] + 1j * y[3]
        out.append(istft(Y, CHUNK)[:, TRIM:-TRIM])
        print(f"Chunk {len(out)}", flush=True)
    inst = np.concatenate(out, 1)[:, :n]
    inst = np.clip(inst, -1, 1)
    o = wave.open(dst, "wb"); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr)
    o.writeframes((inst.T * 32767).astype(np.int16).tobytes()); o.close()


if __name__ == "__main__":
    main(*sys.argv[1:4])
