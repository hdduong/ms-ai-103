# 03 Develop a vision-based chat app

[Develop a vision-based chat app](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-vision-apps/3-develop-visual-chat-app?pivots=text)

- The connection is the same as a text chat. The user message is **multi-part**: one text item and one image item.
- Image bytes go in a data URL: `data:image/jpeg;base64,{image_data}`. A public `https` URL works too. Match the MIME type (`jpeg`, `png`, …).
- **Responses API**: content types are `input_text` and `input_image`, and `image_url` is a string. Read the reply from `response.output_text`.
- **Chat Completions** (models that do not support Responses, such as Phi-4-multimodal-instruct): content types are `text` and `image_url`, and `image_url` is an object `{"url": data_url}`. Read `response.choices[0].message.content`.

![A user message that contains text and an image is sent to the model, which returns text.](images/multi-part-prompt.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-vision-apps/3-develop-visual-chat-app?pivots=text) (CC BY 4.0).

```python
import base64
from pathlib import Path

# Read the local file and turn the bytes into a data URL
image_path = Path("dragon-fruit.jpeg")
with open(image_path, "rb") as image_file:
    image_data = base64.b64encode(image_file.read()).decode("utf-8")
data_url = f"data:image/jpeg;base64,{image_data}"

# Responses API: image_url is the string itself
response = client.responses.create(
    model="gpt-4.1",
    input=[
        {"role": "developer", "content": "You are an AI assistant for chefs planning recipes."},
        {"role": "user", "content": [
            {"type": "input_text", "text": "What desserts could I make with this?"},
            {"type": "input_image", "image_url": data_url},
        ]},
    ],
)
print(response.output_text)
```

```python
# Chat Completions: image_url is an object with a url property
response = client.chat.completions.create(
    model="Phi-4-multimodal-instruct",
    messages=[
        {"role": "system", "content": "You are an AI assistant for chefs planning recipes."},
        {"role": "user", "content": [
            {"type": "text", "text": "What can I make with this fruit?"},
            {"type": "image_url", "image_url": {"url": data_url}},
        ]},
    ],
)
print(response.choices[0].message.content)
```

## Lab: ask about a hosted image

In `image-chat-app.py`, inside the question loop, under **Get a response to image input**:

```python
# Public orange photo; input_image takes the URL string
image_url = "https://microsoftlearning.github.io/mslearn-ai-vision/Labfiles/gen-ai-vision/orange.jpeg"
response = client.responses.create(
    model=model_deployment,
    input=[
        {"role": "developer", "content": system_message},
        {"role": "user", "content": [
            {"type": "input_text", "text": prompt},
            {"type": "input_image", "image_url": image_url},
        ]},
    ],
)
print(response.output_text)
```

Run `python image-chat-app.py` and ask `Suggest some recipes that include this fruit`. The reply is about an orange. Each prompt is a new request: this app does not keep history.

## Lab: ask about a local image

Replace that same block so the image is `mystery-fruit.jpeg` in the starter folder:

```python
# Encode the local file; the data URL must say jpeg
image_path = Path("mystery-fruit.jpeg")
image_format = "jpeg"
with open(image_path, "rb") as image_file:
    image_data = base64.b64encode(image_file.read()).decode("utf-8")
data_url = f"data:image/{image_format};base64,{image_data}"

response = client.responses.create(
    model=model_deployment,
    input=[
        {"role": "developer", "content": system_message},
        {"role": "user", "content": [
            {"type": "input_text", "text": prompt},
            {"type": "input_image", "image_url": data_url},
        ]},
    ],
)
print(response.output_text)
```

Run the app again and ask `What is this fruit? What recipes could I use it in?` The reply should identify the fruit in `mystery-fruit.jpeg`.
