# Twiggy Genie Cinematic Video Assets

Place the four generated cinematic MP4 files in this directory so the landing page automatically plays them instead of the poster-image placeholders:

| Section | Expected filename | Served URL |
| --- | --- | --- |
| Section 1 — Hero: The World of Food | `video-1-food-world.mp4` | `/assets/videos/video-1-food-world.mp4` |
| Section 2 — The Food Experience | `video-2-perfect-dish.mp4` | `/assets/videos/video-2-perfect-dish.mp4` |
| Section 3 — Meet Your AI Genie | `video-3-meet-genie.mp4` | `/assets/videos/video-3-meet-genie.mp4` |
| Section 6 — The Final Moment | `video-4-order-arrives.mp4` | `/assets/videos/video-4-order-arrives.mp4` |

Recommendations:
- Codec: H.264 (`mp4`), muted, 1080p or 720p, web-optimized (`faststart`).
- Duration: 6–12 seconds, seamless loop.
- No audio track needed (videos autoplay muted with `playsInline`).
- Until a file is placed here, the UI honestly shows the themed poster food photograph and a subtle placeholder indicator naming the missing file.
