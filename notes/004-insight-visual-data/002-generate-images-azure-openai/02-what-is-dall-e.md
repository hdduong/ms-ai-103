# 02 What are image-generation models?

[What are image-generation models?](https://learn.microsoft.com/en-us/training/modules/generate-images-azure-openai/2-what-is-dall-e?pivots=text)

- Foundry hosts text-to-image models, including the OpenAI **gpt-image** series and Black Forest Labs **FLUX**. Filter the catalog by the **text to image** inference task. `gpt-image-1` version `2025-04-15` retired on October 28, 2026. This path's lab deploys **gpt-image-2**.
- The model **generates** a new image from the prompt. It does not search a catalog of existing pictures.
- A prompt such as `A robot eating spaghetti` is enough. The playground and the Images API both take that natural-language description.

```python
# One new image from the deployment named in .env. gpt-image-2 for this lab.
img_results = client.images.generate(
    model=model_deployment,
    prompt="A robot eating spaghetti",
    n=1,
)
```
