# 04 Create a client application that uses an image generation model

[Create a client application that uses an image generation model](https://learn.microsoft.com/en-us/training/modules/generate-images-azure-openai/4-dall-e-rest-api?pivots=text)

- Use the OpenAI **Images** API: `client.images.generate`. `n` is how many images. `size` is the resolution, when the model accepts it.
- **gpt-image**, including the lab's **gpt-image-2** deployment, returns the picture as base64 in `b64_json`. Decode it and write a `.png`.
- **FLUX** is a different response. The Foundry Images example for FLUX returns `data[0].url`. Decoding `b64_json` after a FLUX call fails even when generation succeeded.

```python
import base64

# Same deployment as the playground: gpt-image-2
img_results = client.images.generate(
    model=model_deployment,
    prompt="A robot eating a cheeseburger.",
    n=1,
    size="1024x1024",
)
image_data = base64.b64decode(img_results.data[0].b64_json)
with open("image.png", "wb") as image_file:
    image_file.write(image_data)
```

## Lab: save generated images

Starter: [`image-client.py`](https://github.com/MicrosoftLearning/mslearn-ai-vision/blob/7a0a86d4bbef832d62267b61b08e1a58a312cc27/Labfiles/image-client/python/image-client.py). `save_image` is already written. It creates an `images` folder and writes `image_1.png`, `image_2.png`, and so on.

```bash
cd mslearn-ai-vision/Labfiles/image-client/python
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, openai, azure-identity, requests
pip install -r requirements.txt
az login
```

`.env`:

```dotenv
ENDPOINT=https://{foundry-resource-name}.openai.azure.com/openai/v1/
MODEL_DEPLOYMENT=gpt-image-2
```

Under **Add references** and **Initialize the client**:

```python
from dotenv import load_dotenv
from azure.identity import DefaultAzureCredential, get_bearer_token_provider
from openai import OpenAI
import requests
import base64

# Prefer the signed-in user over environment or managed-identity credentials
token_provider = get_bearer_token_provider(
    DefaultAzureCredential(
        exclude_environment_credential=True,
        exclude_managed_identity_credential=True,
    ),
    "https://cognitiveservices.azure.com/.default",
)
# Pass the provider so a later prompt can refresh the token
client = OpenAI(
    base_url=endpoint,
    api_key=token_provider,
)
```

Inside the prompt loop, under **Generate an image**, before the existing `save_image` call:

```python
# gpt-image puts the PNG bytes in b64_json
img = client.images.generate(
    model=model_deployment,
    prompt=input_text,
    n=1,
)
json_response = json.loads(img.model_dump_json())
image_data = json_response["data"][0].get("b64_json")
image_data_in_bytes = base64.b64decode(image_data)
```

Run `python image-client.py` and enter `Create an image of a robot eating pizza`. The app prints a path under `images/image_1.png`. Each prompt is independent. Type `quit` to stop.
