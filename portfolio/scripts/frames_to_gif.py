import glob
import os
import sys
from PIL import Image


def main() -> None:
    if len(sys.argv) < 3:
        raise SystemExit("Usage: frames_to_gif.py <frame_dir> <out_gif> [fps=12] [width=760]")

    frame_dir = sys.argv[1]
    out_gif = sys.argv[2]
    fps = int(sys.argv[3]) if len(sys.argv) > 3 else 10
    target_width = int(sys.argv[4]) if len(sys.argv) > 4 else 680

    frame_paths = sorted(glob.glob(os.path.join(frame_dir, "frame_*.png")))
    if not frame_paths:
        raise SystemExit(f"No frames found in {frame_dir}")

    duration_ms = round(1000 / fps)

    resized = []
    for p in frame_paths:
        img = Image.open(p).convert("RGB")
        if img.width != target_width:
            target_height = round(img.height * (target_width / img.width))
            img = img.resize((target_width, target_height), Image.Resampling.LANCZOS)
        resized.append(img)

    # Use FASTOCTREE with 128 colors + a tiny accent swatch strip so small vermilion 3D lines keep exact hue.
    sample_indices = [0, len(resized) // 3, (2 * len(resized)) // 3]
    swatch_h = 24
    sheet = Image.new("RGB", (resized[0].width, resized[0].height * len(sample_indices) + swatch_h))
    for idx, frame_idx in enumerate(sample_indices):
        sheet.paste(resized[frame_idx], (0, idx * resized[0].height))
    # Paint explicit brand accent swatches in bottom strip (not included in output frames).
    y0 = resized[0].height * len(sample_indices)
    sheet.paste(Image.new("RGB", (resized[0].width // 2, swatch_h), (31, 79, 216)), (0, y0))
    sheet.paste(Image.new("RGB", (resized[0].width // 2, swatch_h), (123, 165, 255)), (resized[0].width // 2, y0))

    shared_palette = sheet.quantize(colors=40, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)

    quantized = [
        frame.quantize(palette=shared_palette, dither=Image.Dither.NONE)
        for frame in resized
    ]

    quantized[0].save(
        out_gif,
        save_all=True,
        append_images=quantized[1:],
        duration=duration_ms,
        loop=0,
        optimize=True,
    )
    size_kb = os.path.getsize(out_gif) / 1024
    print(f"Wrote {out_gif} ({len(quantized)} frames, {size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
