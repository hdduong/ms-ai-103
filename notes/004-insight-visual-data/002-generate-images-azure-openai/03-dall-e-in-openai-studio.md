# 03 Explore image-generation models in Microsoft Foundry portal

[Explore image-generation models in Microsoft Foundry portal](https://learn.microsoft.com/en-us/training/modules/generate-images-azure-openai/3-dall-e-in-openai-studio?pivots=text)

- Deploy the model in a Foundry project, then use the **Images playground**.
- Where the model supports it, set the output **size** and attach a **reference image** the model should base the picture on.
- A follow-up prompt starts a new generation. This playground does not keep the previous picture as conversation history unless you pass it as a reference.

![Images playground after a text-to-image prompt.](images/images-playground.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/generate-images-azure-openai/3-dall-e-in-openai-studio?pivots=text) (CC BY 4.0).

## Lab: generate an image in the playground

Lab: [Generate images with AI](https://microsoftlearning.github.io/mslearn-ai-vision/Instructions/Exercises/02-generate-image.html). Deploy **gpt-image-2** (default settings) and note the deployment name. In the playground, pick the smallest size and submit `A robot eating spaghetti`. Then try `Show the robot in a restaurant`.

The client in [04](04-dall-e-rest-api.md#lab-save-generated-images) uses the same deployment. It wants the Azure OpenAI endpoint, not the project endpoint:

```text
https://{foundry-resource-name}.openai.azure.com/openai/v1/
```
