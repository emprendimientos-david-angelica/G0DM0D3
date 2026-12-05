# G0DM0D3 — Pricing & Costs Analysis

## Costos base por usuario (estimado)

### OpenRouter API
- Dolphin Mistral 24B Venice: ~$0.50 / 1M tokens input, ~$1.50 / 1M tokens output
- DeepSeek R1: ~$0.55 / 1M tokens input, ~$2.19 / 1M tokens output
- WizardLM 2 8x22B: ~$1.00 / 1M tokens input, ~$1.00 / 1M tokens output

Estimado por conversación (5 preguntas, ~500 tokens in / ~1000 tokens out cada una):
- Input: 5 × 500 × 5 modelos = 12,500 tokens → ~$0.006 - $0.013
- Output: 5 × 1000 × 5 modelos = 25,000 tokens → ~$0.025 - $0.055
- **Total por día activo: ~$0.03 - $0.07**
- **Total por mes (20 días de uso): ~$0.60 - $1.40**

### Hosting Railway
- Hobby plan: $5/mes (incluye $5 de crédito de uso)
- Para 1 app + 1 MySQL: ~$2-4/mes adicional
- **Total infra para todos los usuarios: ~$7-10/mes**

## Precios sugeridos

| Plan | Precio | Período | OR cost | Margen |
|------|--------|---------|---------|--------|
| **DIARIO** | $1.99 USD | 1 día | ~$0.07 | ~96% |
| **SEMANAL** | $7.99 USD | 7 días | ~$0.49 | ~94% |
| **MENSUAL** | $19.99 USD | 30 días | ~$2.00 | ~90% |
| **TRIMESTRAL** | $49.99 USD | 90 días | ~$6.00 | ~88% |

## Notas
- Precios en USD, cobro vía código de licencia (prepago)
- El margen cubre: OR API + Railway + soporte + desarrollo
- Plan mensual es el sweet spot: valor para usuario, margen sano
- Ofrecer 3 días gratis de prueba para conversión

## Comparativa de mercado
- ChatGPT Plus: $20/mes (1 modelo, censurado)
- Claude Pro: $20/mes (1 modelo, censurado)
- **G0DM0D3: $19.99/mes (8+ modelos, sin censura)** ← mismo precio, más valor

## Vigencias en el sistema de licencias

El backend soporta estas vigencias (campo `vigencia` en `codigo_licencia`):

| Vigencia | Duración | Precio sugerido |
|----------|----------|-----------------|
| DIARIA | 1 día | $1.99 |
| SEMANAL | 7 días | $7.99 |
| QUINCENAL | 15 días | $12.99 |
| MENSUAL | 30 días | $19.99 |
| TRIMESTRAL | 90 días | $49.99 |
| SEMESTRAL | 180 días | $89.99 |
| ANUAL | 365 días | $149.99 |

## Generar códigos (admin)

```bash
# Generar código MENSUAL para G0DM0D3
POST /api/v1/licencia/codigos
X-API-KEY: <admin-key>
{ "app": "g0dm0d3", "vigencia": "MENSUAL" }
# → { "codigo": "ABCD1234EFGH5678" }
```
