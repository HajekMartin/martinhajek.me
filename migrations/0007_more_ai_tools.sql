INSERT INTO tools (id, name, category, url, logo_path, sort_order) VALUES
  ('unsloth', 'Unsloth', 'technology', 'https://unsloth.ai/', '/icons/unsloth.png', 470),
  ('litellm', 'LiteLLM', 'technology', 'https://www.litellm.ai/', '/icons/litellm.png', 480),
  ('vllm', 'vLLM', 'technology', 'https://vllm.ai/', '/icons/vllm.ico', 490),
  ('openrouter', 'OpenRouter', 'technology', 'https://openrouter.ai/', '/icons/openrouter.svg', 500),
  ('huggingface', 'Hugging Face', 'technology', 'https://huggingface.co/', '/icons/huggingface.svg', 510),
  ('gitea', 'Gitea', 'technology', 'https://about.gitea.com/', '/icons/gitea.svg', 520),
  ('flutter', 'Flutter', 'technology', 'https://flutter.dev/', '/icons/flutter.svg', 530),
  ('auth0', 'Auth0', 'technology', 'https://auth0.com/', '/icons/auth0.svg', 540),
  ('atlassian', 'Atlassian', 'technology', 'https://www.atlassian.com/', '/icons/atlassian.svg', 550),
  ('mistral', 'Mistral AI', 'technology', 'https://mistral.ai/', '/icons/mistralai.svg', 560)
ON CONFLICT(id) DO NOTHING;
