# 02 What are image-generation models?

[What are image-generation models?](https://learn.microsoft.com/en-us/training/modules/generate-images-azure-openai/2-what-is-dall-e?pivots=text)

- Foundry hosts text-to-image models, including the OpenAI **gpt-image-1** series and Black Forest Labs **FLUX**. Filter the catalog by the **text to image** inference task.
- The model **generates** a new image from the prompt. It does not search a catalog of existing pictures.
- A prompt such as `A robot eating spaghetti` is enough. The playground and the Images API both take that natural-language description.

```python
# One new image from a text prompt; the model does not look up a stock photo
img_results = client.images.generate(
    model="gpt-image-1",
    prompt="A robot eating spaghetti",
    n=1,
)
```
