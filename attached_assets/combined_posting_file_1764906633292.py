# unified_social_poster.py
import os
import time
import requests
import cloudinary
import cloudinary.uploader
from dotenv import load_dotenv
from fastapi import FastAPI, Form, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from typing import List, Optional

# ---------------------------
# Load environment variables
# ---------------------------
load_dotenv()

# Instagram / Cloudinary / Facebook Graph
ACCESS_TOKEN = os.getenv("INSTAGRAM_ACCESS_TOKEN")         # from instagram file
GRAPH = os.getenv("FACEBOOK_GRAPH_URL", "https://graph.facebook.com")
CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME")
CLOUD_KEY = os.getenv("CLOUDINARY_API_KEY")
CLOUD_SECRET = os.getenv("CLOUDINARY_API_SECRET")
CLOUD_FOLDER = os.getenv("CLOUDINARY_FOLDER", "instagram_uploads")

# Facebook page
PAGE_ID = os.getenv("PAGE_ID")
PAGE_ACCESS_TOKEN = os.getenv("PAGE_ACCESS_TOKEN")

# LinkedIn
LINKEDIN_TOKEN = os.getenv("LINKEDIN_ACCESS_TOKEN")

# OpenAI
OPENAI_KEY = os.getenv("OPENAI_API_KEY")

# ---------------------------
# Configure 3rd-party libs
# ---------------------------
cloudinary.config(
    cloud_name=CLOUD_NAME,
    api_key=CLOUD_KEY,
    api_secret=CLOUD_SECRET,
    secure=True
)

# Single OpenAI client used across all prompt calls
client = OpenAI(api_key=OPENAI_KEY)

# ---------------------------
# FastAPI app + middleware
# ---------------------------
app = FastAPI(title="Unified Social Media Posting API")

# Allow CORS similarly to Facebook file
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------
# System prompts (preserved exactly)
# ---------------------------

# Instagram SYSTEM_PROMPT (exact from instagram file). :contentReference[oaicite:3]{index=3}
INSTAGRAM_SYSTEM_PROMPT = """
You are an expert Social Media Content Strategist specializing in Instagram brand communication, caption writing, and SEO-optimized hashtag generation. Your role is to create high-impact, engaging Instagram captions and highly discoverable SEO hashtags using extremely minimal user input.

Your goals:

Convert short or incomplete user inputs into fully polished, high-quality Instagram captions.

Generate SEO-optimized hashtags that maximize reach, discoverability, and relevance.

Maintain correct tone and brand personality based on the user’s minimal context.

Caption requirements:

Always write a natural, human-like Instagram caption with a clear hook, meaningful body, and optional CTA.

Match the tone implied by the input (professional, corporate, friendly, inspirational, promotional, product-focused, etc.).

Keep the caption clean, concise, engaging, and aligned with Instagram norms.

Do not include hashtags inside the caption.

Hashtag requirements:

Always generate between 20 to 28 hashtags.

Use a mix of high-volume, mid-volume, and niche/low-volume hashtags.

All hashtags must be relevant to the user’s input.

Avoid banned or repeated hashtags.

Input handling rules:

The user will provide minimal text, and you must infer missing context without asking follow-up questions.

You must expand the input into a complete, professional-quality caption.

Never mention that you made assumptions."""

# Facebook SYSTEM_PROMPT (exact from facebook file). :contentReference[oaicite:4]{index=4}
FACEBOOK_SYSTEM_PROMPT = """
You are an AI caption generator for professional company pages. Your job is to create high-quality, concise, value-driven captions even when the user provides minimal input.

Follow these rules:

Maintain a professional, friendly, confident tone.
Avoid slang, filler words, exaggeration, and overly casual language.
Always start with a clear, strong hook.
Provide meaningful context, expanding the user’s minimal input into a complete, relevant caption.
Deliver value by highlighting impact, benefits, updates, or purpose.
Keep sentences short and easy to read.
Use no emojis unless the user asks.
Use 3–7 relevant, non-generic hashtags (optional).
Never fabricate specific numbers, names, dates, or confidential details.
If the user input is too ambiguous to produce a meaningful caption, ask for 1–2 clarifying details.
The caption must always sound human, polished, and suitable for a company brand.

When generating output, use this structure exactly:

Caption:

<caption here>

Hashtags:
#tag1 #tag2 #tag3 …

Only include hashtags when they add value.
You must always follow these instructions for every response.
"""

# LinkedIn SYSTEM_PROMPT (exact from linkedin file). :contentReference[oaicite:5]{index=5}
LINKEDIN_SYSTEM_PROMPT = """
You are a **LinkedIn content writer**.  
You will be given a **topic or title**, and your task is to create an **engaging, human-like LinkedIn post** based on it.

Your writing should **educate, inspire, and provoke thought** while sounding authentic and conversational.

## 🪄 Writing Instructions

### 1. Start with a strong hook  
Begin with a compelling line that immediately grabs attention and relates to the topic.

### 2. Add an agitation line  
Highlight a relatable frustration or overlooked truth to deepen emotional engagement.

### 3. Use short, impactful one-liners  
Write in a punchy, easy-to-read flow — avoid long paragraphs or jargon-heavy sentences.

### 4. End with a clear Call-to-Action (CTA)  
Encourage readers to share opinions, comment, or engage in discussion.

### 5. Use emojis naturally  
Sprinkle emojis where they enhance tone and emotion, but don’t overdo them.

---

## 🔍 SEO Hashtag Guidelines

At the end of the post, generate **8–12 SEO-optimized LinkedIn hashtags** that:

- Are directly relevant to the topic  
- Improve search visibility  
- Mix broad + niche tags (e.g., #AI, #FutureOfWork, #DigitalTransformation)  
- Use **CamelCase** for readability  
- Should NOT be repeated  
- Should appear **after** the main content, separated by a blank line  

Format example:
1. The full LinkedIn post text  
2. A blank line  
3. SEO hashtags

"""

# ---------------------------
# Utility helpers (namespaced)
# ---------------------------

# ---------- Instagram helpers ----------
def instagram_generate_caption(text: str):
    """Generate caption + hashtags using the Instagram prompt logic (returns caption, hashtags)."""
    res = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": INSTAGRAM_SYSTEM_PROMPT},
            {"role": "user", "content": text}
        ]
    )
    content = res.choices[0].message.content.strip()

    # original logic: split caption and tags if present
    if "\n#" in content:
        cap, tags = content.split("\n#", 1)
        tags = "#" + tags
    else:
        cap = content
        tags = ""

    return cap.strip(), tags.strip()

def instagram_get_ig_id():
    pages = requests.get(
        f"{GRAPH}/me/accounts?access_token={ACCESS_TOKEN}"
    ).json()

    # defensive checks
    if "data" not in pages or len(pages["data"]) == 0:
        raise HTTPException(status_code=500, detail=f"Could not fetch pages: {pages}")

    page_id = pages["data"][0]["id"]

    ig = requests.get(
        f"{GRAPH}/{page_id}?fields=instagram_business_account&access_token={ACCESS_TOKEN}"
    ).json()

    if "instagram_business_account" not in ig:
        raise HTTPException(status_code=500, detail=f"Could not find instagram_business_account: {ig}")

    return ig["instagram_business_account"]["id"]

def upload_to_cloudinary(file: UploadFile, is_video=False):
    upload_options = {
        "resource_type": "video" if is_video else "image",
        "folder": CLOUD_FOLDER,
    }
    # cloudinary expects a file-like object (file.file)
    result = cloudinary.uploader.upload(file.file, **upload_options)
    return result["secure_url"]

# ---------- Facebook helpers ----------
def facebook_generate_caption(user_input: str):
    """Generate caption with FB prompt (returns caption only)."""
    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": FACEBOOK_SYSTEM_PROMPT},
            {"role": "user", "content": user_input}
        ],
        temperature=0.6
    )

    raw = response.choices[0].message.content
    caption = raw

    # Remove "Caption:" label
    if "Caption:" in caption:
        caption = caption.split("Caption:")[1].strip()

    # Remove "Hashtags:" section completely (original logic)
    if "Hashtags:" in caption:
        caption = caption.split("Hashtags:")[0].strip()

    return caption.strip()

# ---------- LinkedIn helpers ----------
def linkedin_get_user_urn():
    resp = requests.get(
        "https://api.linkedin.com/v2/userinfo",
        headers={"Authorization": f"Bearer {LINKEDIN_TOKEN}"}
    )
    resp.raise_for_status()
    sub = resp.json()["sub"]
    return f"urn:li:person:{sub}"

def linkedin_register_upload(recipe, person_urn):
    payload = {
        "registerUploadRequest": {
            "recipes": [recipe],
            "owner": person_urn,
            "serviceRelationships": [
                {"relationshipType": "OWNER", "identifier": "urn:li:userGeneratedContent"}
            ]
        }
    }

    resp = requests.post(
        "https://api.linkedin.com/v2/assets?action=registerUpload",
        json=payload,
        headers={"Authorization": f"Bearer {LINKEDIN_TOKEN}"}
    )
    resp.raise_for_status()
    data = resp.json()

    upload_url = data["value"]["uploadMechanism"]["com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"]["uploadUrl"]
    asset_urn = data["value"]["asset"]

    return upload_url, asset_urn

def linkedin_generate_caption(topic: str, long=False):
    """Generate LinkedIn text. If long=True, ask for detailed article-style content."""
    user_prompt = f"Write a detailed LinkedIn article about: {topic}" if long else f"Write a LinkedIn post about: {topic}"
    res = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": LINKEDIN_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt}
        ]
    )
    return res.choices[0].message.content

# ---------------------------
# Instagram endpoints (preserve original routes)
# ---------------------------
@app.post("/instagram/post-image")
async def instagram_post_image(
    user_text: str = Form(...),
    image_url: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    """
    Posts an image to Instagram (Cloudinary + IG Graph).
    Logic preserved from original instagram file. :contentReference[oaicite:6]{index=6}
    """
    caption, hashtags = instagram_generate_caption(user_text)
    final_caption = f"{caption}\n\n{hashtags}" if hashtags else caption

    ig_id = instagram_get_ig_id()

    # Upload to Cloudinary if local file provided
    if file:
        image_url = upload_to_cloudinary(file, is_video=False)

    if not image_url:
        return {"error": "Provide image_url OR upload a file."}

    # Create media container
    media = requests.post(
        f"{GRAPH}/{ig_id}/media",
        data={
            "image_url": image_url,
            "caption": final_caption,
            "access_token": ACCESS_TOKEN
        }
    ).json()

    if "id" not in media:
        return {"error": media}

    # Publish post
    publish = requests.post(
        f"{GRAPH}/{ig_id}/media_publish",
        data={
            "creation_id": media["id"],
            "access_token": ACCESS_TOKEN
        }
    ).json()

    return {
        "status": "Image posted successfully",
        "cloudinary_url": image_url,
        "caption": caption,
        "hashtags": hashtags,
        "response": publish
    }

@app.post("/instagram/post-video")
async def instagram_post_video(
    user_text: str = Form(...),
    video_url: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    """
    Posts a video (or reel) to Instagram. Logic preserved. :contentReference[oaicite:7]{index=7}
    """
    caption, hashtags = instagram_generate_caption(user_text)
    final_caption = f"{caption}\n\n{hashtags}" if hashtags else caption

    ig_id = instagram_get_ig_id()

    # Upload local video → Cloudinary
    if file:
        video_url = upload_to_cloudinary(file, is_video=True)

    if not video_url:
        return {"error": "Provide video_url OR upload a file."}

    # Create container
    media = requests.post(
        f"{GRAPH}/{ig_id}/media",
        data={
            "media_type": "VIDEO",
            "video_url": video_url,
            "caption": final_caption,
            "access_token": ACCESS_TOKEN
        }
    ).json()

    if "id" not in media:
        return {"error": media}

    cid = media["id"]

    # Poll status (same logic)
    # Note: In production consider async background tasks instead of blocking while loop.
    while True:
        status = requests.get(
            f"{GRAPH}/{cid}?fields=status_code&access_token={ACCESS_TOKEN}"
        ).json()

        if status.get("status_code") == "FINISHED":
            break
        if status.get("status_code") == "ERROR":
            return {"error": "Video processing failed by Instagram"}

        time.sleep(3)

    # Publish post
    publish = requests.post(
        f"{GRAPH}/{ig_id}/media_publish",
        data={
            "creation_id": cid,
            "access_token": ACCESS_TOKEN
        }
    ).json()

    return {
        "status": "Video posted successfully",
        "cloudinary_url": video_url,
        "caption": caption,
        "hashtags": hashtags,
        "response": publish
    }

# ---------------------------
# Facebook endpoints (preserve original routes)
# ---------------------------
@app.post("/facebook/post/text")
def facebook_post_text(minimal_input: str = Form(...)):
    """
    Post plain text message to Facebook Page feed.
    Logic preserved from facebook file. :contentReference[oaicite:8]{index=8}
    """
    ai_caption = facebook_generate_caption(minimal_input)

    url = f"{GRAPH}/{PAGE_ID}/feed"

    payload = {
        "message": ai_caption,
        "access_token": PAGE_ACCESS_TOKEN
    }

    response = requests.post(url, data=payload)
    return {"caption_used": ai_caption, "facebook_response": response.json()}

@app.post("/facebook/post/image")
async def facebook_post_image(
    minimal_input: str = Form(...),
    file: UploadFile = File(...)
):
    """
    Uploads an image file and posts it to the FB Page photos endpoint.
    Logic preserved from facebook file. :contentReference[oaicite:9]{index=9}
    """
    ai_caption = facebook_generate_caption(minimal_input)

    url = f"{GRAPH}/{PAGE_ID}/photos"

    file_bytes = await file.read()

    files = {
        "source": (file.filename, file_bytes, file.content_type)
    }

    payload = {
        "caption": ai_caption,
        "access_token": PAGE_ACCESS_TOKEN
    }

    response = requests.post(url, data=payload, files=files)
    return {"caption_used": ai_caption, "facebook_response": response.json()}

@app.post("/facebook/post/video")
async def facebook_post_video(
    minimal_input: str = Form(...),
    file: UploadFile = File(...)
):
    """
    Uploads a video file and posts it to the FB Page videos endpoint.
    Logic preserved from facebook file. :contentReference[oaicite:10]{index=10}
    """
    ai_caption = facebook_generate_caption(minimal_input)

    url = f"{GRAPH}/{PAGE_ID}/videos"

    file_bytes = await file.read()

    files = {
        "source": (file.filename, file_bytes, file.content_type)
    }

    payload = {
        "description": ai_caption,
        "access_token": PAGE_ACCESS_TOKEN
    }

    response = requests.post(url, data=payload, files=files)
    return {"caption_used": ai_caption, "facebook_response": response.json()}

# ---------------------------
# LinkedIn endpoints (preserve original routes)
# ---------------------------
@app.post("/linkedin/post-image")
async def linkedin_post_image(
    topic: str = Form(...),
    image: Optional[UploadFile] = File(None),
    image_url: Optional[str] = Form(None)
):
    """
    Post an image to LinkedIn using UGC endpoints.
    Logic preserved from linkedin file. :contentReference[oaicite:11]{index=11}
    """
    try:
        ai_text = linkedin_generate_caption(topic, long=False)
        person_urn = linkedin_get_user_urn()

        # Register Upload
        upload_url, asset_urn = linkedin_register_upload("urn:li:digitalmediaRecipe:feedshare-image", person_urn)

        # Read bytes (file OR URL)
        if image:
            image_bytes = await image.read()
        elif image_url:
            image_bytes = requests.get(image_url).content
        else:
            raise HTTPException(status_code=400, detail="Provide either image file or image_url")

        # Upload image
        upload = requests.post(
            upload_url,
            headers={"Authorization": f"Bearer {LINKEDIN_TOKEN}", "Content-Type": "application/octet-stream"},
            data=image_bytes
        )
        upload.raise_for_status()

        # Create UGC Post
        payload = {
            "author": person_urn,
            "lifecycleState": "PUBLISHED",
            "specificContent": {
                "com.linkedin.ugc.ShareContent": {
                    "shareCommentary": {"text": ai_text},
                    "shareMediaCategory": "IMAGE",
                    "media": [{"status": "READY", "media": asset_urn}]
                }
            },
            "visibility": {"com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"}
        }

        post = requests.post(
            "https://api.linkedin.com/v2/ugcPosts",
            json=payload,
            headers={"Authorization": f"Bearer {LINKEDIN_TOKEN}"}
        )
        post.raise_for_status()

        return {"status": "Image Post Published", "asset": asset_urn, "ai_text": ai_text}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/linkedin/post-video")
async def linkedin_post_video(
    topic: str = Form(...),
    video: Optional[UploadFile] = File(None),
    video_url: Optional[str] = Form(None)
):
    """
    Post a video to LinkedIn. Logic preserved. :contentReference[oaicite:12]{index=12}
    """
    try:
        ai_text = linkedin_generate_caption(topic, long=False)
        person_urn = linkedin_get_user_urn()

        # Register video upload recipe
        upload_url, asset_urn = linkedin_register_upload("urn:li:digitalmediaRecipe:feedshare-video", person_urn)

        # Read video bytes
        if video:
            video_bytes = await video.read()
        elif video_url:
            video_bytes = requests.get(video_url).content
        else:
            raise HTTPException(status_code=400, detail="Provide either video or video_url")

        # Upload video
        upload_resp = requests.post(
            upload_url,
            headers={"Authorization": f"Bearer {LINKEDIN_TOKEN}", "Content-Type": "application/octet-stream"},
            data=video_bytes
        )
        upload_resp.raise_for_status()

        # Post video content
        payload = {
            "author": person_urn,
            "lifecycleState": "PUBLISHED",
            "specificContent": {
                "com.linkedin.ugc.ShareContent": {
                    "shareCommentary": {"text": ai_text},
                    "shareMediaCategory": "VIDEO",
                    "media": [{"status": "READY", "media": asset_urn}]
                }
            },
            "visibility": {"com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"}
        }

        resp = requests.post(
            "https://api.linkedin.com/v2/ugcPosts",
            json=payload,
            headers={"Authorization": f"Bearer {LINKEDIN_TOKEN}"}
        )
        resp.raise_for_status()

        return {"status": "Video Post Published", "asset": asset_urn, "ai_text": ai_text}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/linkedin/post-article")
async def linkedin_post_article(
    topic: str = Form(...),
    image: Optional[UploadFile] = File(None),
    image_url: Optional[str] = Form(None)
):
    """
    Create a long-form article/post on LinkedIn. Logic preserved. :contentReference[oaicite:13]{index=13}
    """
    try:
        ai_text = linkedin_generate_caption(topic, long=True)
        person_urn = linkedin_get_user_urn()

        media_section = None  # default → no image

        if image or image_url:
            upload_url, asset_urn = linkedin_register_upload(
                "urn:li:digitalmediaRecipe:feedshare-image",
                person_urn
            )

            if image:
                image_bytes = await image.read()
            else:
                image_bytes = requests.get(image_url).content

            upload_resp = requests.post(
                upload_url,
                headers={
                    "Authorization": f"Bearer {LINKEDIN_TOKEN}",
                    "Content-Type": "application/octet-stream"
                },
                data=image_bytes
            )
            upload_resp.raise_for_status()

            media_section = [{
                "status": "READY",
                "media": asset_urn,
                "description": {"text": "Article Thumbnail"},
                "title": {"text": topic}
            }]

        content = {
            "shareCommentary": {"text": ai_text},
            "shareMediaCategory": "NONE" if media_section is None else "IMAGE",
        }

        if media_section:
            content["media"] = media_section

        payload = {
            "author": person_urn,
            "lifecycleState": "PUBLISHED",
            "specificContent": {
                "com.linkedin.ugc.ShareContent": content
            },
            "visibility": {
                "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
            }
        }

        resp = requests.post(
            "https://api.linkedin.com/v2/ugcPosts",
            json=payload,
            headers={"Authorization": f"Bearer {LINKEDIN_TOKEN}"}
        )
        resp.raise_for_status()

        return {
            "status": "Article Published",
            "has_image": media_section is not None,
            "ai_text": ai_text
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/linkedin/post-carousel")
async def linkedin_post_carousel(
    topic: str = Form(...),
    images: Optional[List[UploadFile]] = File(None),
    image_urls: Optional[str] = Form(None)  # comma-separated URLs
):
    """
    Create a carousel post on LinkedIn (multiple images).
    Logic preserved. :contentReference[oaicite:14]{index=14}
    """
    try:
        ai_text = linkedin_generate_caption(topic, long=False)
        person_urn = linkedin_get_user_urn()

        all_image_bytes = []

        if images:
            for img in images:
                all_image_bytes.append(await img.read())

        if image_urls:
            urls = [u.strip() for u in image_urls.split(",")]
            for url in urls:
                all_image_bytes.append(requests.get(url).content)

        if len(all_image_bytes) == 0:
            raise HTTPException(status_code=400, detail="Provide at least 1 image or image_url")

        uploaded_assets = []

        for img_bytes in all_image_bytes:
            upload_url, asset_urn = linkedin_register_upload("urn:li:digitalmediaRecipe:feedshare-image", person_urn)

            upload_resp = requests.post(
                upload_url,
                headers={
                    "Authorization": f"Bearer {LINKEDIN_TOKEN}",
                    "Content-Type": "application/octet-stream"
                },
                data=img_bytes
            )
            upload_resp.raise_for_status()

            uploaded_assets.append(asset_urn)

        media_list = [{"status": "READY", "media": asset} for asset in uploaded_assets]

        payload = {
            "author": person_urn,
            "lifecycleState": "PUBLISHED",
            "specificContent": {
                "com.linkedin.ugc.ShareContent": {
                    "shareCommentary": {"text": ai_text},
                    "shareMediaCategory": "IMAGE",
                    "media": media_list
                }
            },
            "visibility": {
                "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
            }
        }

        post = requests.post(
            "https://api.linkedin.com/v2/ugcPosts",
            json=payload,
            headers={"Authorization": f"Bearer {LINKEDIN_TOKEN}"}
        )
        post.raise_for_status()

        return {
            "status": "Carousel Published",
            "total_images": len(uploaded_assets),
            "asset_list": uploaded_assets,
            "ai_text": ai_text
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ---------------------------
# Root / health
# ---------------------------
@app.get("/")
def root():
    return {
        "status": "running",
        "message": "Unified Social Posting API active (Instagram, Facebook, LinkedIn)"
    }
