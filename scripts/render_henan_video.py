import json
import math
import os
import shutil
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRIP_DIR = os.path.join(ROOT_DIR, "public", "trips", "2026-12-henan")
ASSETS_DIR = os.path.join(TRIP_DIR, "assets")
OUT_MP4 = os.path.join(ASSETS_DIR, "overview.mp4")
OUT_POSTER = os.path.join(ASSETS_DIR, "video_poster.jpg")
OUT_META = os.path.join(ASSETS_DIR, "video_meta.json")
WORK_DIR = "/tmp/travel_trails_video_build"

W, H = 1280, 720
FPS = 30
XFADE_DUR = 0.35

# Verified macOS font paths
FONT_SERIF_PATH = "/System/Library/Fonts/Supplemental/Songti.ttc"
FONT_SANS_PATH = "/System/Library/Fonts/Hiragino Sans GB.ttc"
FONT_LATIN_PATH = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"

# Anthropic Claude Light Parchment Palette
C_BG = (0xF5, 0xF4, 0xEF, 255)
C_BAND = (0xEF, 0xEC, 0xE3, 255)
C_CARD = (0xFF, 0xFF, 0xFF, 255)
C_LINE = (0xE3, 0xDF, 0xD4, 255)
C_INK = (0x14, 0x14, 0x13, 255)
C_INK_2 = (0x5E, 0x5D, 0x59, 255)
C_MUTED = (0x87, 0x86, 0x7F, 255)
C_CLAY = (0xD9, 0x77, 0x57, 255)
C_CLAY_DEEP = (0xB8, 0x58, 0x38, 255)

DAY_COLORS = {
    "d1": (0xC1, 0x5F, 0x3C, 255),
    "d2": (0x9E, 0x76, 0x32, 255),
    "d3": (0x38, 0x72, 0x66, 255),
    "d4": (0x47, 0x62, 0x82, 255),
}

FORBIDDEN_TERMS = ["牛肉汤", "涮牛肚", "牛肉水煎包", "牛肉面", "葛记焖饼", "不翻汤", "小街锅贴", "武哥跑马汤", "全季", "枕云悬崖", "三皇寨", "CZ3395", "古墓", "巩义"]


def load_font(path, size, index=0):
    try:
        return ImageFont.truetype(path, size, index=index)
    except Exception:
        return ImageFont.truetype(FONT_SANS_PATH, size)


def run_cmd(cmd, capture=False):
    res = subprocess.run(
        cmd,
        check=True,
        stdout=subprocess.PIPE if capture else None,
        stderr=subprocess.PIPE if capture else None,
        text=True,
    )
    return res.stdout.strip() if capture else ""


def probe_duration(path):
    out = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            path,
        ],
        capture=True,
    )
    return float(out)


def synthesize_tts(text, out_mp3):
    last_err = None
    for attempt in range(3):
        try:
            run_cmd(
                [
                    "uvx",
                    "edge-tts",
                    "--voice",
                    "zh-CN-YunxiNeural",
                    "--rate=+6%",
                    "--text",
                    text,
                    "--write-media",
                    out_mp3,
                ],
                capture=True,
            )
            dur = probe_duration(out_mp3)
            if dur > 0.2:
                return dur
        except Exception as exc:
            last_err = exc
    raise RuntimeError(f"edge-tts failed after 3 attempts for {text!r}: {last_err}")


def draw_star(draw, cx, cy, r_outer, color):
    ri = r_outer * 0.28
    pts = [
        (cx, cy - r_outer),
        (cx + ri, cy - ri),
        (cx + r_outer, cy),
        (cx + ri, cy + ri),
        (cx, cy + r_outer),
        (cx - ri, cy + ri),
        (cx - r_outer, cy),
        (cx - ri, cy - ri),
    ]
    draw.polygon(pts, fill=color)


def wrap_lines(draw, text, font, max_width):
    lines = []
    cur = ""
    punct = set("，。、！？：；）》」』.,!?;:)")
    for ch in text:
        cand = cur + ch
        bbox = draw.textbbox((0, 0), cand, font=font)
        if bbox[2] - bbox[0] <= max_width or not cur:
            cur = cand
        elif ch in punct and len(cur) > 1:
            # Keep trailing punctuation on current line rather than starting next line
            lines.append(cur + ch)
            cur = ""
        else:
            lines.append(cur)
            cur = ch
    if cur:
        lines.append(cur)
    # Prevent single-character orphan on last line by pulling 1 char from previous line
    if len(lines) >= 2 and len(lines[-1]) <= 2 and len(lines[-2]) >= 6:
        lines[-1] = lines[-2][-1] + lines[-1]
        lines[-2] = lines[-2][:-1]
    return lines


def balance_subtitle_lines(draw, text, font, max_width):
    full_w = draw.textbbox((0, 0), text, font=font)[2] - draw.textbbox((0, 0), text, font=font)[0]
    if full_w <= max_width:
        return [text]
    # Try splitting near midpoint at natural punctuation first
    mid = len(text) // 2
    best_idx = None
    best_dist = 999
    for idx, ch in enumerate(text):
        if ch in "，。、；" and 4 <= idx <= len(text) - 4:
            left = text[: idx + 1]
            right = text[idx + 1 :]
            lw = draw.textbbox((0, 0), left, font=font)[2] - draw.textbbox((0, 0), left, font=font)[0]
            rw = draw.textbbox((0, 0), right, font=font)[2] - draw.textbbox((0, 0), right, font=font)[0]
            if lw <= max_width and rw <= max_width and abs(idx - mid) < best_dist:
                best_dist = abs(idx - mid)
                best_idx = idx
    if best_idx is not None:
        return [text[: best_idx + 1], text[best_idx + 1 :]]
    lines = wrap_lines(draw, text, font, max_width)
    if len(lines) > 2:
        lines = wrap_lines(draw, text, font, 1150)
    return lines


def make_subtitle_png(text, out_png):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    font = load_font(FONT_SANS_PATH, 23)
    lines = balance_subtitle_lines(draw, text, font, 1060)
    line_h = 32
    text_widths = [draw.textbbox((0, 0), ln, font=font)[2] - draw.textbbox((0, 0), ln, font=font)[0] for ln in lines]
    box_w = min(1180, max(text_widths) + 52)
    box_h = len(lines) * line_h + 22
    x0 = (W - box_w) // 2
    y1 = 696
    y0 = y1 - box_h

    draw.rounded_rectangle([x0, y0, x0 + box_w, y1], radius=14, fill=(20, 20, 19, 214), outline=(255, 255, 255, 36), width=1)
    y_cursor = y0 + 11
    for ln in lines:
        bbox = draw.textbbox((0, 0), ln, font=font)
        tw = bbox[2] - bbox[0]
        tx = (W - tw) // 2
        draw.text((tx, y_cursor), ln, font=font, fill=(245, 244, 239, 255))
        y_cursor += line_h

    img.save(out_png)


def make_cover_overlay(out_png):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # Smooth two-pass scrim without horizontal step artifacts
    scrim_h = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shd = ImageDraw.Draw(scrim_h)
    for x in range(W):
        t = max(0.0, 1.0 - x / (W * 0.88))
        alpha = int(170 * (t ** 1.2) + 42)
        shd.line([(x, 0), (x, H)], fill=(20, 20, 19, alpha))
    img = Image.alpha_composite(img, scrim_h)

    scrim_v = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    svd = ImageDraw.Draw(scrim_v)
    for y in range(H):
        if y > H * 0.40:
            tb = (y - H * 0.40) / (H * 0.60)
            svd.line([(0, y), (W, y)], fill=(20, 20, 19, int(85 * (tb ** 1.15))))
    img = Image.alpha_composite(img, scrim_v)

    draw = ImageDraw.Draw(img)
    f_brand = load_font(FONT_SANS_PATH, 16)
    f_title = load_font(FONT_SERIF_PATH, 54, index=1)
    f_route = load_font(FONT_SANS_PATH, 24)
    f_pill = load_font(FONT_SANS_PATH, 17)

    # Top clay tag with crisp vector 4-point star
    draw.rounded_rectangle([68, 128, 344, 166], radius=19, fill=(217, 119, 87, 240))
    draw_star(draw, 92, 147, 7.5, (255, 255, 255, 255))
    draw.text((108, 137), "Travel Trails · 元旦全景路线", font=f_brand, fill=(255, 255, 255, 255))

    # Hero Title
    draw.text((68, 196), "2026 元旦 · 河南 4 天 3 晚", font=f_title, fill=(245, 244, 239, 255))

    # Route subtitle
    draw.text(
        (68, 286),
        "广州 → 洛阳 · 老君山 · 白马寺 · 汉魏故城 · 郑州 · 少林寺 → 广州",
        font=f_route,
        fill=(242, 224, 214, 255),
    )

    # 3 translucent editorial pills
    pills = [
        ("去 12.31 07:20 CZ3363", False),
        ("回 01.03 22:00 3U4838", False),
        ("全程无牛肉", True),
    ]
    px = 68
    py = 352
    for label, accent in pills:
        bb = draw.textbbox((0, 0), label, font=f_pill)
        pw = (bb[2] - bb[0]) + 34
        fill = (217, 119, 87, 220) if accent else (245, 244, 239, 44)
        border = (242, 170, 145, 190) if accent else (245, 244, 239, 100)
        draw.rounded_rectangle([px, py, px + pw, py + 40], radius=20, fill=fill, outline=border, width=1)
        draw.text((px + 17, py + 10), label, font=f_pill, fill=(255, 255, 255, 255))
        px += pw + 12

    img.save(out_png)


def make_poster_jpg(bg_photo_path, overlay_png, out_jpg):
    bg = Image.open(bg_photo_path).convert("RGBA")
    # Center-crop / scale to 1280x720
    src_ratio = bg.width / bg.height
    dst_ratio = W / H
    if src_ratio > dst_ratio:
        nh = H
        nw = int(round(H * src_ratio))
    else:
        nw = W
        nh = int(round(W / src_ratio))
    bg = bg.resize((nw, nh), Image.Resampling.LANCZOS)
    x0 = (nw - W) // 2
    y0 = (nh - H) // 2
    bg = bg.crop((x0, y0, x0 + W, y0 + H))

    ov = Image.open(overlay_png).convert("RGBA")
    comp = Image.alpha_composite(bg, ov).convert("RGB")
    comp.save(out_jpg, quality=88)


def rounded_mask(size, radius):
    # Supersampled 4x mask for crisp anti-aliased rounded cutout
    scale = 4
    w, h = size
    m = Image.new("L", (w * scale, h * scale), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, w * scale - 1, h * scale - 1], radius=radius * scale, fill=255)
    return m.resize((w, h), Image.Resampling.LANCZOS)


def make_split_overlay(scene_idx, total_scenes, day_key, badge_text, headline, bullets, photo_caption, out_png):
    img = Image.new("RGBA", (W, H), C_BG)
    draw = ImageDraw.Draw(img)

    # Top editorial bar
    f_latin = load_font(FONT_LATIN_PATH, 20)
    f_top_meta = load_font(FONT_SANS_PATH, 15)
    draw_star(draw, 56, 37, 8, C_CLAY)
    draw.text((74, 26), "Travel Trails", font=f_latin, fill=C_INK)
    meta_right = f"2026 元旦 · 河南 4 天 3 晚    {scene_idx:02d} / {total_scenes:02d}"
    bb = draw.textbbox((0, 0), meta_right, font=f_top_meta)
    draw.text((1232 - (bb[2] - bb[0]), 29), meta_right, font=f_top_meta, fill=C_MUTED)
    draw.line([(48, 68), (1232, 68)], fill=C_LINE, width=1)

    # Subtle shadow + left white itinerary card (x=48..556, y=96..576)
    card_box = [48, 96, 556, 576]
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle([48, 100, 556, 580], radius=20, fill=(20, 20, 19, 18))
    shadow = shadow.filter(ImageFilter.GaussianBlur(8))
    img = Image.alpha_composite(img, shadow)
    draw = ImageDraw.Draw(img)

    draw.rounded_rectangle(card_box, radius=20, fill=C_CARD, outline=C_LINE, width=1)

    day_color = DAY_COLORS[day_key]
    f_badge = load_font(FONT_SANS_PATH, 15)
    f_head = load_font(FONT_SERIF_PATH, 31, index=1)
    f_bullet = load_font(FONT_SANS_PATH, 20)

    # Day Badge
    bb_b = draw.textbbox((0, 0), badge_text, font=f_badge)
    bw = (bb_b[2] - bb_b[0]) + 28
    draw.rounded_rectangle([80, 128, 80 + bw, 160], radius=16, fill=day_color)
    draw.text((94, 136), badge_text, font=f_badge, fill=(255, 255, 255, 255))

    # Headline
    draw.text((80, 180), headline, font=f_head, fill=C_INK)
    draw.line([(80, 232), (524, 232)], fill=C_LINE, width=1)

    # 3 wrapped bullets
    by = 258
    for btext in bullets:
        draw.ellipse([82, by + 9, 90, by + 17], fill=day_color)
        wlines = wrap_lines(draw, btext, f_bullet, 418)
        for j, wln in enumerate(wlines):
            draw.text((104, by + j * 30), wln, font=f_bullet, fill=C_INK_2)
        by += len(wlines) * 30 + 20

    # Punch crisp transparent window on the right (x=580..1232, y=96..576, size 652x480)
    win_w, win_h = 652, 480
    hole = rounded_mask((win_w, win_h), 20)
    alpha = img.getchannel("A")
    # Subtract transparent window
    inv = Image.eval(hole, lambda v: 255 - v)
    alpha.paste(inv, (580, 96))
    img.putalpha(alpha)

    # Border ring & photo caption chip on separate overlay pass
    cap_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cap_layer)
    cd.rounded_rectangle([580, 96, 1232, 576], radius=20, outline=C_LINE, width=2)

    f_cap = load_font(FONT_SANS_PATH, 16)
    bb_c = draw.textbbox((0, 0), photo_caption, font=f_cap)
    cw = (bb_c[2] - bb_c[0]) + 28
    cd.rounded_rectangle([600, 522, 600 + cw, 556], radius=17, fill=(20, 20, 19, 195), outline=(255, 255, 255, 50), width=1)
    cd.text((614, 530), photo_caption, font=f_cap, fill=(245, 244, 239, 255))

    img = Image.alpha_composite(img, cap_layer)
    img.save(out_png)


def make_closing_collage(out_bg_png, out_ov_png):
    quad_names = ["longmen.jpg", "laojunshan.jpg", "henan_museum.jpg", "shaolin.jpg"]
    canvas = Image.new("RGB", (W, H), (20, 20, 19))
    qw, qh = W // 2, H // 2
    for idx, qn in enumerate(quad_names):
        im = Image.open(os.path.join(ASSETS_DIR, qn)).convert("RGB")
        src_r = im.width / im.height
        dst_r = qw / qh
        if src_r > dst_r:
            nh = qh
            nw = int(round(qh * src_r))
        else:
            nw = qw
            nh = int(round(qw / src_r))
        im = im.resize((nw, nh), Image.Resampling.LANCZOS)
        x0 = (nw - qw) // 2
        y0 = (nh - qh) // 2
        im = im.crop((x0, y0, x0 + qw, y0 + qh))
        cx = (idx % 2) * qw
        cy = (idx // 2) * qh
        canvas.paste(im, (cx, cy))
    canvas.save(out_bg_png)

    ov = Image.new("RGBA", (W, H), (20, 20, 19, 165))
    draw = ImageDraw.Draw(ov)
    draw.line([(W // 2, 0), (W // 2, H)], fill=(245, 244, 239, 45), width=2)
    draw.line([(0, H // 2), (W, H // 2)], fill=(245, 244, 239, 45), width=2)

    # Center warm editorial card (fully opaque to hide collage seam behind it)
    card = [250, 168, 1030, 506]
    draw.rounded_rectangle(card, radius=24, fill=(245, 244, 239, 255), outline=(227, 223, 212, 255), width=2)

    f_mark = load_font(FONT_LATIN_PATH, 24)
    f_title = load_font(FONT_SERIF_PATH, 42, index=1)
    f_sub = load_font(FONT_SANS_PATH, 22)

    # Center brand with vector star
    brand_txt = "Travel Trails"
    bb_b = draw.textbbox((0, 0), brand_txt, font=f_mark)
    tw_b = bb_b[2] - bb_b[0]
    bx = (W - (tw_b + 30)) // 2
    draw_star(draw, bx + 10, 230, 9.5, C_CLAY)
    draw.text((bx + 28, 216), brand_txt, font=f_mark, fill=C_INK)

    t1 = "2026 元旦 · 河南 4 天 3 晚"
    bb1 = draw.textbbox((0, 0), t1, font=f_title)
    draw.text(((W - (bb1[2] - bb1[0])) // 2, 286), t1, font=f_title, fill=C_INK)

    t2 = "下方查看完整 S 形实景路线与逐段打车距离"
    bb2 = draw.textbbox((0, 0), t2, font=f_sub)
    draw.text(((W - (bb2[2] - bb2[0])) // 2, 376), t2, font=f_sub, fill=C_CLAY_DEEP)

    ov.save(out_ov_png)


def render_scene_clip(scene_spec, scene_dur, sub_items, t_global_start, approx_total_dur, out_mp4, tmp_dir):
    n_frames = int(round(scene_dur * FPS))
    exact_dur = n_frames / FPS
    idx = scene_spec["idx"]
    kind = scene_spec["kind"]

    inputs = []
    chains = []

    if kind == "cover":
        photo_path = os.path.join(ASSETS_DIR, scene_spec["photo"])
        ov_png = os.path.join(tmp_dir, f"ov_{idx}.png")
        inputs.extend(["-i", photo_path, "-i", ov_png])
        # Smooth slow zoom 1.0 -> 1.08 on 2560x1440 canvas
        chains.append(
            f"[0:v]scale=2560:1440:force_original_aspect_ratio=increase:flags=lanczos,"
            f"crop=2560:1440,"
            f"zoompan=z='1+0.08*on/{n_frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n_frames}:s={W}x{H}:fps={FPS}[bg]"
        )
        chains.append("[bg][1:v]overlay=0:0:format=auto[base]")
        next_in = 2
    elif kind == "split":
        ov_png = os.path.join(tmp_dir, f"ov_{idx}.png")
        photo_mode = scene_spec.get("photo_mode", "zoom")
        if photo_mode == "pan":
            photo_path = os.path.join(ASSETS_DIR, scene_spec["photo"])
            inputs.extend(["-loop", "1", "-t", f"{exact_dur:.3f}", "-i", photo_path, "-i", ov_png])
            chains.append(f"color=c=#F5F4EF:s={W}x{H}:r={FPS}:d={exact_dur:.3f}[canvas]")
            chains.append(
                f"[0:v]scale=-1:480:flags=lanczos,"
                f"crop=652:480:x='(iw-652)*t/{exact_dur:.3f}':y=0,fps={FPS}[win]"
            )
            chains.append("[canvas][win]overlay=580:96[bg]")
            chains.append("[bg][1:v]overlay=0:0:format=auto[base]")
            next_in = 2
        elif photo_mode == "dual":
            p1_path = os.path.join(ASSETS_DIR, scene_spec["photo"])
            p2_path = os.path.join(ASSETS_DIR, scene_spec["photo2"])
            inputs.extend(["-i", p1_path, "-i", p2_path, "-i", ov_png])
            half_frames = n_frames // 2 + int(round(0.45 * FPS))
            rem_frames = n_frames - (n_frames // 2)
            offset_sec = (n_frames // 2) / FPS
            chains.append(f"color=c=#F5F4EF:s={W}x{H}:r={FPS}:d={exact_dur:.3f}[canvas]")
            chains.append(
                f"[0:v]scale=1956:1440:force_original_aspect_ratio=increase:flags=lanczos,"
                f"crop=1956:1440,"
                f"zoompan=z='1+0.07*on/{half_frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={half_frames}:s=652x480:fps={FPS}[w1]"
            )
            chains.append(
                f"[1:v]scale=1956:1440:force_original_aspect_ratio=increase:flags=lanczos,"
                f"crop=1956:1440,"
                f"zoompan=z='1+0.07*on/{rem_frames + 14}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={rem_frames + 14}:s=652x480:fps={FPS}[w2]"
            )
            chains.append(f"[w1][w2]xfade=transition=fade:duration=0.45:offset={offset_sec:.3f}[win]")
            chains.append("[canvas][win]overlay=580:96[bg]")
            chains.append("[bg][2:v]overlay=0:0:format=auto[base]")
            next_in = 3
        else:
            photo_path = os.path.join(ASSETS_DIR, scene_spec["photo"])
            inputs.extend(["-i", photo_path, "-i", ov_png])
            chains.append(f"color=c=#F5F4EF:s={W}x{H}:r={FPS}:d={exact_dur:.3f}[canvas]")
            chains.append(
                f"[0:v]scale=1956:1440:force_original_aspect_ratio=increase:flags=lanczos,"
                f"crop=1956:1440,"
                f"zoompan=z='1+0.08*on/{n_frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n_frames}:s=652x480:fps={FPS}[win]"
            )
            chains.append("[canvas][win]overlay=580:96[bg]")
            chains.append("[bg][1:v]overlay=0:0:format=auto[base]")
            next_in = 2
    elif kind == "closing":
        bg_png = os.path.join(tmp_dir, f"bg_{idx}.png")
        ov_png = os.path.join(tmp_dir, f"ov_{idx}.png")
        inputs.extend(["-i", bg_png, "-i", ov_png])
        chains.append(
            f"[0:v]scale=2560:1440:flags=lanczos,"
            f"zoompan=z='1.06-0.06*on/{n_frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n_frames}:s={W}x{H}:fps={FPS}[bg]"
        )
        chains.append("[bg][1:v]overlay=0:0:format=auto[base]")
        next_in = 2
    else:
        raise ValueError(f"Unknown kind: {kind}")

    # Progress bar track at bottom (4px clay strip sliding across screen)
    chains.append(f"color=c=#E3DFD4:s={W}x4:r={FPS}:d={exact_dur:.3f}[pbg]")
    chains.append(f"color=c=#D97757:s={W}x4:r={FPS}:d={exact_dur:.3f}[pfg]")
    chains.append("[base][pbg]overlay=0:716[v_pb]")
    chains.append(
        f"[v_pb][pfg]overlay=x='-W + W*({t_global_start:.3f}+t)/{approx_total_dur:.3f}':y=716[v0]"
    )

    cur_label = "v0"
    for b_idx, (sub_png, l_start, l_end) in enumerate(sub_items):
        inputs.extend(["-i", sub_png])
        out_label = f"v_{b_idx + 1}"
        chains.append(
            f"[{cur_label}][{next_in}:v]overlay=0:0:enable='between(t,{l_start:.3f},{l_end:.3f})'[{out_label}]"
        )
        cur_label = out_label
        next_in += 1

    filter_complex = ";".join(chains)
    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        *inputs,
        "-filter_complex",
        filter_complex,
        "-map",
        f"[{cur_label}]",
        "-t",
        f"{exact_dur:.3f}",
        "-r",
        str(FPS),
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        out_mp4,
    ]
    run_cmd(cmd)
    return exact_dur


def main():
    os.makedirs(ASSETS_DIR, exist_ok=True)
    if os.path.exists(WORK_DIR):
        shutil.rmtree(WORK_DIR)
    os.makedirs(WORK_DIR, exist_ok=True)

    scenes = [
        {
            "idx": 1,
            "chapter": "行程总览",
            "day_key": "d1",
            "kind": "cover",
            "photo": "laojunshan.jpg",
            "narration": [
                "2026年元旦，从广州出发，用四天三晚走完河南最精华的文化与冰雪山岳线。",
                "去程早班机直飞洛阳，返程从郑州飞回，不走回头路，全程无牛肉。",
            ],
        },
        {
            "idx": 2,
            "chapter": "D1 · 洛阳石窟与应天门",
            "day_key": "d1",
            "kind": "split",
            "photo": "longmen.jpg",
            "badge": "DAY 1 · 12.31 周四",
            "headline": "初抵洛阳 · 龙门石窟",
            "bullets": [
                "07:20 飞 09:45 落地洛阳，打车赴王城公园美仑酒店存箱",
                "午餐：匡家驴肉汤或俊青鲫鱼豆腐汤（无牛老店）",
                "导西北服务区入龙门西山，配讲解细看卢舍那大佛",
            ],
            "caption": "龙门石窟 · 奉先寺卢舍那大佛",
            "narration": [
                "第一天早班机九点四十五落地洛阳，先到王城公园美仑酒店存好行李，中午喝本地人推荐的驴肉汤或鲫鱼豆腐汤。",
                "下午打车直导龙门石窟西北服务区，配官方讲解聚焦西山卢舍那大佛，省腿力又看得懂。",
            ],
        },
        {
            "idx": 3,
            "chapter": None,  # Grouped under D1 chapter
            "day_key": "d1",
            "kind": "split",
            "photo": "yingtianmen.jpg",
            "photo_mode": "pan",
            "badge": "DAY 1 · 12.31 夜晚",
            "headline": "应天门夜景与地铁老馆",
            "bullets": [
                "应天门北广场免费看亮灯与 3D 灯光秀",
                "乘地铁 1 号线赴西工饭庄避晚高峰拥堵",
                "猪肉锅贴 + 老洛阳卤面，步行回王城公园美仑酒店",
            ],
            "caption": "应天门北广场夜景",
            "narration": [
                "傍晚回到应天门北广场免费看灯光秀，接着乘地铁一号线下穿晚高峰去西工饭庄。",
                "吃现烙猪肉锅贴配老洛阳卤面，饭后散步回王城公园美仑酒店休息。",
            ],
        },
        {
            "idx": 4,
            "chapter": "D2 · 老君山冰雪金顶",
            "day_key": "d2",
            "kind": "split",
            "photo": "laojunshan.jpg",
            "badge": "DAY 2 · 01.01 周五",
            "headline": "宿云景索道口 · 亮灯后下山",
            "bullets": [
                "退房带箱报备车牌，直达寻迹民宿(云景索道店)放箱",
                "步行 3 分钟双索道登顶，走云景天路与十里画屏",
                "17:45 亮灯后滑道+双索道下山回民宿洗热水澡",
            ],
            "caption": "老君山金顶道观群",
            "narration": [
                "第二天退房带着行李出发，报备车牌直达云景索道旁的寻迹民宿放箱，步行三分钟乘双索道登顶。",
                "晴天走云景天路漫步十里画屏，看完傍晚金顶亮灯与投影秀，立刻乘滑道加双索道丝滑下山，回民宿舒舒服服洗热水澡。",
            ],
        },
        {
            "idx": 5,
            "chapter": "D3 · 白马寺·汉魏与河南博物院",
            "day_key": "d3",
            "kind": "split",
            "photo": "baimasi.jpg",
            "photo2": "hanwei_museum.jpg",
            "photo_mode": "dual",
            "badge": "DAY 3 · 01.02 周六",
            "headline": "白马寺 · 汉魏故城 → 豫博",
            "bullets": [
                "包车北上直达白马寺（中国第一古刹+四国佛殿），午吃清澜斋素食",
                "7 分钟车程顺逛隔壁汉魏故城遗址博物馆，冬季室内暖和零爬坡",
                "连霍高速赴郑州东卸箱 → 17:30 华夏古乐 + 豫博夜场",
            ],
            "caption": "洛阳白马寺 · 汉魏故城遗址博物馆",
            "narration": [
                "第三天从寻迹民宿包车北上，两小时十五分直抵洛阳东郊白马寺，逛完在出口吃明码标价的清澜斋素食自助。",
                "随后仅七分钟车程顺逛紧邻的汉魏洛阳故城遗址博物馆，再上连霍高速直抵郑州东城际酒店卸箱，傍晚轻装听华夏古乐逛河南博物院夜场。",
            ],
        },
        {
            "idx": 6,
            "chapter": "D4 · 少林寺与返程",
            "day_key": "d4",
            "kind": "split",
            "photo": "shaolin.jpg",
            "badge": "DAY 4 · 01.03 周日",
            "headline": "从容逛少林寺 · 乘川航返穗",
            "bullets": [
                "08:00 带箱包车赴嵩山，09:30 前进少林寺避团",
                "常住院 + 10:30 免费武术表演 + 历代塔林（不加爬）",
                "登封焦盖烧饼烩羊肉 → 返郑萧记烩面 → 22:00 3U4838 飞广州",
            ],
            "caption": "嵩山少林寺 · 常住院与塔林",
            "narration": [
                "最后一天包车直奔嵩山少林寺，专注慢逛常住院、免费武术表演和历代塔林，中午吃登封焦盖烧饼配大锅烩羊肉。",
                "下午从容返回郑州吃碗萧记三鲜烩面，晚上十点整乘川航三U四八三八直飞回广州。",
            ],
        },
        {
            "idx": 7,
            "chapter": None,
            "day_key": "d1",
            "kind": "closing",
            "narration": [
                "完整路线地图、分段耗时公里数与全场景购票清单都在下方页面里，祝元旦旅途顺利。",
            ],
        },
    ]

    # Verify zero forbidden terms
    all_texts = []
    for sc in scenes:
        all_texts.extend(sc.get("narration", []))
        all_texts.extend(sc.get("bullets", []))
        all_texts.append(sc.get("headline", ""))
    joined_txt = "\n".join(all_texts)
    for bad in FORBIDDEN_TERMS:
        if bad in joined_txt:
            raise SystemExit(f"FORBIDDEN TERM IN VIDEO SCRIPT: {bad}")

    # Step 1: Synthesize all TTS beats & plan exact durations
    print("[1/4] Synthesizing Chinese voiceover beats via edge-tts...")
    beat_gap = 0.25
    lead_pad = 0.42
    tail_pad = 0.48
    total_scenes = len(scenes)

    scene_timings = []
    for sc in scenes:
        idx = sc["idx"]
        local_t = lead_pad
        beats = []
        for b_idx, line in enumerate(sc["narration"]):
            mp3_path = os.path.join(WORK_DIR, f"tts_{idx}_{b_idx}.mp3")
            dur = synthesize_tts(line, mp3_path)
            sub_png = os.path.join(WORK_DIR, f"sub_{idx}_{b_idx}.png")
            make_subtitle_png(line, sub_png)
            b_start = local_t
            b_end = local_t + dur
            beats.append({"mp3": mp3_path, "sub": sub_png, "dur": dur, "l_start": b_start, "l_end": b_end})
            local_t = b_end + beat_gap

        raw_dur = local_t - beat_gap + tail_pad
        # Snap cleanly to frame grid
        snapped_frames = math.ceil(raw_dur * FPS)
        scene_dur = snapped_frames / FPS
        scene_timings.append({"scene": sc, "dur": scene_dur, "beats": beats})
        print(f"  Scene {idx}: {scene_dur:.2f}s ({len(beats)} beats)")

    # Compute exact global start timestamp per scene after xfade overlaps
    global_t = 0.0
    for i, st in enumerate(scene_timings):
        st["g_start"] = global_t
        global_t += st["dur"] - (XFADE_DUR if i < total_scenes - 1 else 0.0)
    approx_total_dur = global_t

    # Step 2: Generate static RGBA overlays & poster
    print("[2/4] Generating Claude-styled graphic overlays & poster...")
    for st in scene_timings:
        sc = st["scene"]
        idx = sc["idx"]
        ov_png = os.path.join(WORK_DIR, f"ov_{idx}.png")
        if sc["kind"] == "cover":
            make_cover_overlay(ov_png)
            make_poster_jpg(os.path.join(ASSETS_DIR, sc["photo"]), ov_png, OUT_POSTER)
        elif sc["kind"] == "split":
            make_split_overlay(
                idx,
                total_scenes,
                sc["day_key"],
                sc["badge"],
                sc["headline"],
                sc["bullets"],
                sc["caption"],
                ov_png,
            )
        elif sc["kind"] == "closing":
            bg_png = os.path.join(WORK_DIR, f"bg_{idx}.png")
            make_closing_collage(bg_png, ov_png)

    # Step 3: Render individual scene clips
    print("[3/4] Rendering 30fps animated scene clips...")
    clip_paths = []
    actual_durs = []
    for st in scene_timings:
        idx = st["scene"]["idx"]
        clip_path = os.path.join(WORK_DIR, f"clip_{idx}.mp4")
        sub_items = [(b["sub"], b["l_start"], b["l_end"]) for b in st["beats"]]
        exact_dur = render_scene_clip(st["scene"], st["dur"], sub_items, st["g_start"], approx_total_dur, clip_path, WORK_DIR)
        clip_paths.append(clip_path)
        actual_durs.append(exact_dur)

    # Recompute exact global starts using probed actual_durs
    real_starts = []
    acc = 0.0
    for i, d in enumerate(actual_durs):
        real_starts.append(acc)
        acc += d - (XFADE_DUR if i < total_scenes - 1 else 0.0)
    total_dur = acc

    # Step 4: Join scene clips via xfade + mix timed audio tracks + normalize + +faststart
    print("[4/4] Encoding final MP4 with xfade & loudnorm audio...")
    v_inputs = []
    for cp in clip_paths:
        v_inputs.extend(["-i", cp])

    a_inputs = []
    a_filters = []
    a_labels = []
    beat_counter = 0
    for s_idx, st in enumerate(scene_timings):
        g0 = real_starts[s_idx]
        for b in st["beats"]:
            in_idx = len(clip_paths) + beat_counter
            a_inputs.extend(["-i", b["mp3"]])
            delay_ms = int(round((g0 + b["l_start"]) * 1000))
            lbl = f"ab{beat_counter}"
            a_filters.append(f"[{in_idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={delay_ms}|{delay_ms}[{lbl}]")
            a_labels.append(f"[{lbl}]")
            beat_counter += 1

    # Chain xfade across video clips
    xf_chains = []
    prev_v = "0:v"
    for i in range(1, total_scenes):
        offset = real_starts[i]
        out_v = f"xv{i}" if i < total_scenes - 1 else "vout"
        xf_chains.append(f"[{prev_v}][{i}:v]xfade=transition=fade:duration={XFADE_DUR:.3f}:offset={offset:.3f}[{out_v}]")
        prev_v = out_v

    amix_chain = (
        f"{''.join(a_labels)}amix=inputs={beat_counter}:duration=longest:dropout_transition=0:normalize=0,"
        f"loudnorm=I=-16:TP=-1.5:LRA=11,apad[aout]"
    )
    full_filter = ";".join([*xf_chains, *a_filters, amix_chain])

    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            *v_inputs,
            *a_inputs,
            "-filter_complex",
            full_filter,
            "-map",
            "[vout]",
            "-map",
            "[aout]",
            "-t",
            f"{total_dur:.3f}",
            "-c:v",
            "libx264",
            "-profile:v",
            "main",
            "-level",
            "4.0",
            "-preset",
            "medium",
            "-crf",
            "24",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            "-ar",
            "44100",
            "-ac",
            "2",
            "-movflags",
            "+faststart",
            OUT_MP4,
        ]
    )

    # Save chapter metadata
    chapters = []
    for s_idx, st in enumerate(scene_timings):
        ch = st["scene"].get("chapter")
        if ch:
            chapters.append(
                {
                    "label": ch,
                    "start": round(real_starts[s_idx], 2),
                    "day": st["scene"]["day_key"],
                }
            )
    final_dur = probe_duration(OUT_MP4)
    meta = {"duration": round(final_dur, 2), "chapters": chapters}
    with open(OUT_META, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    # Final verification assertions
    vinfo = run_cmd(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", OUT_MP4],
        capture=True,
    ).rstrip(",")
    ainfo = run_cmd(
        ["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_name", "-of", "csv=p=0", OUT_MP4],
        capture=True,
    ).rstrip(",")
    size_mb = os.path.getsize(OUT_MP4) / (1024 * 1024)
    assert vinfo == "1280,720", f"Unexpected video dimensions: {vinfo}"
    assert "aac" in ainfo, f"Missing AAC audio stream: {ainfo}"
    assert final_dur > 45.0, f"Video too short: {final_dur}"
    assert size_mb < 15.0, f"Video too large: {size_mb:.2f} MB"

    shutil.rmtree(WORK_DIR, ignore_errors=True)
    print(f"BUILT_VIDEO: {OUT_MP4} | {vinfo} | {final_dur:.2f}s | {size_mb:.2f} MB | POSTER & META SAVED")


if __name__ == "__main__":
    main()
