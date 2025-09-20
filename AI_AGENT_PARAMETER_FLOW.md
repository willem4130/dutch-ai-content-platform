# 🤖 AI Agent Parameter Flow Documentation

> **Complete guide to how every editable parameter in the prompts section directly affects AI content generation behavior**

## 🎯 Executive Summary

The Dutch AI Content Generation Platform allows users to fully customize AI agent behavior through an intuitive interface. **Every parameter you edit in the `/prompts` page directly impacts how OpenAI generates content**. This document explains exactly how each setting flows from the UI to the AI model.

---

## 📊 Visual Flow Chart: UI → Database → AI Generation

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────────┐    ┌──────────────────┐
│   USER EDITS    │    │    DATABASE      │    │   CONTENT GENERATION │    │   OPENAI API     │
│   UI PROMPTS    │───▶│    STORAGE       │───▶│      PROCESS         │───▶│     CALL         │
│                 │    │                  │    │                     │    │                  │
└─────────────────┘    └──────────────────┘    └─────────────────────┘    └──────────────────┘
         │                       │                        │                        │
         ▼                       ▼                        ▼                        ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────────┐    ┌──────────────────┐
│ Agent Selector  │    │ AIAgent Table    │    │ getAgentConfig()    │    │ System Message   │
│ Category Prompts│    │ CategoryPrompt   │    │ Build Messages      │    │ User Message     │
│ Technical Config│    │ TechnicalConfig  │    │ Apply Settings      │    │ Model Settings   │
│ Writing Instruct│    │ WritingInstructs │    │                     │    │                  │
└─────────────────┘    └──────────────────┘    └─────────────────────┘    └──────────────────┘
```

---

## ⚙️ Parameter Deep Dive: How Each Setting Affects AI Behavior

### 🎭 **1. Agent Selection**
**Location:** Top of prompts page
**Database:** `AIAgent` table
**Impact:** Determines which complete configuration set to use

```javascript
// Code Flow:
const agent = await getAgentConfiguration(agentId)
// Loads: categoryPrompts[], technicalConfig, writingInstructions
```

**User Impact:**
- ✅ Switch between different AI personalities
- ✅ Use specialized agents for different content types
- ✅ Create custom agents with unique configurations

---

### 📝 **2. Category Prompts (System Messages)**
**Location:** `/prompts` → "Prompts" tab
**Database:** `CategoryPrompt` table
**Impact:** **Primary AI behavior controller** - becomes OpenAI system message

```javascript
// Code Flow in openai-client.ts:
const categoryPrompt = agent.categoryPrompts.find(p => p.category === category)

const completion = await openai.chat.completions.create({
  messages: [
    { role: "system", content: categoryPrompt.prompt }, // ← YOUR EDIT HERE
    { role: "user", content: userPrompt }
  ]
})
```

**What You Can Edit:**
- **🎭 Prompt Text:** Core AI personality and behavior instructions
- **🎯 Key Points:** Specific focus areas (converted to comma-separated)
- **🎨 Tone:** Writing style (warm, professional, energetic, etc.)
- **🎪 Focus:** Content emphasis (business outcomes, emotions, trends, etc.)
- **🖼️ Icon & Name:** Visual representation and categorization

**Real Impact Examples:**
```
❌ Generic Prompt: "Write about team building"
✅ Optimized Prompt: "Je bent een expert content creator voor goeduitje.nl
   gespecialiseerd in corporate team building activiteiten. Creëer
   professionele Nederlandse content die bedrijfsvoordelen benadrukt..."

Result: AI generates business-focused, professional Dutch content
instead of generic team building advice.
```

---

### ⚙️ **3. Technical Configuration**
**Location:** `/prompts` → "Technisch" tab
**Database:** `TechnicalConfig` table
**Impact:** Controls OpenAI API parameters directly

```javascript
// Code Flow:
const config = agent.technicalConfig || defaults

const completion = await openai.chat.completions.create({
  model: config.model,           // ← YOUR EDIT
  temperature: config.temperature, // ← YOUR EDIT
  max_tokens: config.maxTokens,   // ← YOUR EDIT
  response_format: { type: config.responseFormat } // ← YOUR EDIT
})
```

**Parameters & Effects:**

| Parameter | Effect | Example Values |
|-----------|--------|----------------|
| **Model** | AI intelligence level | `gpt-4o` (smart), `gpt-3.5-turbo` (fast) |
| **Temperature** | Creativity vs consistency | `0.1` (factual), `0.7` (balanced), `1.0` (creative) |
| **Max Tokens** | Response length limit | `500` (short), `2000` (long), `4000` (very long) |
| **Response Format** | Output structure | `json_object` (structured), `text` (free-form) |

**Real Impact:**
- 🌡️ **Temperature 0.2:** Consistent, factual content (good for business)
- 🌡️ **Temperature 0.8:** Creative, varied content (good for marketing)
- 📏 **Max Tokens 1000:** ~500 word articles
- 📏 **Max Tokens 3000:** ~1500 word long-form content

---

### 📋 **4. Writing Instructions (User Prompt Template)**
**Location:** `/prompts` → "Instructies" tab
**Database:** `WritingInstructions` table
**Impact:** Builds the user message sent to OpenAI + adds requirements

```javascript
// Code Flow - builds the user message:
let userPrompt = instructions.userPromptTemplate
  .replace("{topic}", topic)
  .replace("{extraInput}", extraInput || "")

// Adds your custom requirements:
userPrompt += contentRequirements + languageGuidelines + seoRequirements
```

**What You Can Edit:**

#### 📝 **User Prompt Template**
- **Variables:** `{topic}`, `{extraInput}`
- **Structure:** How user input becomes AI instruction
- **Format:** JSON output specification

#### 🎯 **Content Requirements**
- **Word count:** "300-500 woorden per artikel"
- **Structure:** "Duidelijke paragraaf structuur"
- **Elements:** "Call-to-action aan het einde"

#### 🌍 **Language Guidelines**
- **Language style:** "Vloeiend Nederlands"
- **Tone adaptation:** "Professionele toon aangepast per categorie"
- **Writing style:** "Actieve schrijfstijl"

#### 🔍 **SEO Optimization**
- **Title optimization:** "Keyword-rijke titels"
- **Content structure:** "Scanbare content met headers"
- **Keyword usage:** "Natuurlijke keyword integratie"

**Real Example:**
```javascript
// Your Template:
"Onderwerp: {topic}\n{extraInput}\n\nCreëer een artikel over dit onderwerp..."

// Becomes:
"Onderwerp: Kerstworkshops voor teams\nFocus op traditionele gerechten\n\nCreëer een artikel over dit onderwerp..."

// Plus automatically added:
"Content vereisten:\n- 300-500 woorden per artikel\n- SEO-geoptimaliseerde titel\n\nTaal richtlijnen:\n- Vloeiend Nederlands\n- Professionele toon\n\nSEO Optimalisatie vereisten:\n- Keyword-rijke titels\n- Natuurlijke keyword integratie"
```

---

## 🔗 Parameter Connection Matrix

| UI Section | Database Table | AI Impact | OpenAI Field | User Sees Effect In |
|------------|----------------|-----------|---------------|-------------------|
| **Agent Selector** | `AIAgent` | Complete config set | All | All generated content |
| **Category Prompt Text** | `CategoryPrompt.prompt` | **System personality** | `messages[0].content` | Content style & focus |
| **Category Key Points** | `CategoryPrompt.keyPoints` | Focus areas | System message | Content topics covered |
| **Category Tone** | `CategoryPrompt.tone` | Writing style | System message | Language formality |
| **Model** | `TechnicalConfig.model` | AI intelligence | `model` | Content quality |
| **Temperature** | `TechnicalConfig.temperature` | Creativity level | `temperature` | Content variety |
| **Max Tokens** | `TechnicalConfig.maxTokens` | Length limit | `max_tokens` | Content length |
| **Response Format** | `TechnicalConfig.responseFormat` | Output structure | `response_format` | JSON vs text |
| **User Template** | `WritingInstructions.userPromptTemplate` | User instruction | `messages[1].content` | How topics become prompts |
| **Content Requirements** | `WritingInstructions.contentRequirements` | Added rules | User message | Content structure |
| **Language Guidelines** | `WritingInstructions.languageGuidelines` | Language style | User message | Dutch quality |
| **SEO Rules** | `WritingInstructions.seoOptimization` | SEO compliance | User message | Search optimization |

---

## 💡 Real Examples: How Changes Affect Output

### Example 1: Category Prompt Change
**Before:** Generic system prompt
```
"Write content about team building activities."
```

**After:** Specialized Dutch business prompt
```
"Je bent een expert content creator voor goeduitje.nl gespecialiseerd in
corporate team building activiteiten. Creëer professionele Nederlandse
content over team building die bedrijfsvoordelen van kookworkshops
benadrukt en concrete voorbeelden geeft van teamdynamiek verbetering..."
```

**Result:** Content shifts from generic advice to business-focused Dutch culinary team building with ROI emphasis.

### Example 2: Temperature Change
**Temperature 0.2 (Conservative):**
```json
{
  "title": "Teambuilding Kookworkshop: Effectieve Samenwerking",
  "content": "Een kookworkshop biedt teams de mogelijkheid om samen te werken..."
}
```

**Temperature 0.8 (Creative):**
```json
{
  "title": "Culinaire Teammagie: Van Collega's naar Kookcollectief!",
  "content": "Stel je voor: jullie team transformeert van spreadsheet-surfers naar saus-specialisten..."
}
```

### Example 3: SEO Rules Addition
**Without SEO Rules:**
```
Title: "Teambuilding met Koken"
Content: Basic description...
```

**With SEO Rules:** `"Keyword-rijke titels", "Natuurlijke keyword integratie"`
```
Title: "Teambuilding Kookworkshop Amsterdam: Effectieve Bedrijfstraining 2024"
Content: Includes keywords naturally: "teambuilding activiteiten", "kookworkshop bedrijven", "Amsterdam locatie"...
```

---

## 🛠️ Developer Implementation Details

### Database Schema Relationships
```sql
AIAgent (1) → (many) CategoryPrompt
AIAgent (1) → (1) TechnicalConfig
AIAgent (1) → (1) WritingInstructions
```

### API Flow
```javascript
// 1. Content generation request
POST /api/content/generate-direct
{ topic, category, extraInput }

// 2. Agent configuration loading
const agent = await getAgentConfiguration(agentId)

// 3. Message construction
const systemMessage = categoryPrompt.prompt
const userMessage = buildUserPrompt(instructions, topic, extraInput)

// 4. OpenAI API call
const response = await openai.chat.completions.create({
  model: config.model,
  messages: [
    { role: "system", content: systemMessage },
    { role: "user", content: userMessage }
  ],
  temperature: config.temperature,
  max_tokens: config.maxTokens,
  response_format: { type: config.responseFormat }
})
```

### Edit Flow
```javascript
// 1. User edits in UI
PUT /api/agents/{id}/prompts/{category}
PUT /api/agents/{id}/instructions
PUT /api/agents/{id}/config

// 2. Database update
await prisma.categoryPrompt.update()
await prisma.writingInstructions.update()
await prisma.technicalConfig.update()

// 3. Immediate effect on next generation
// No caching - changes apply instantly
```

---

## 🎯 Key Takeaways

1. **✅ Every UI Edit Has Real Impact:** All parameters directly modify OpenAI API calls
2. **🔄 Changes Apply Instantly:** No caching - edits affect next content generation
3. **🎭 Category Prompts = AI Personality:** Most powerful setting for behavior change
4. **⚙️ Technical Config = Performance:** Controls quality, length, creativity
5. **📝 Writing Instructions = Structure:** Controls how user input becomes AI instruction
6. **🔗 Everything is Connected:** Agent → Category → Technical → Instructions → OpenAI

**Bottom Line:** The prompts interface gives users complete control over AI behavior through a user-friendly interface that directly manipulates sophisticated AI parameters.

---

*Last Updated: 2024 | For Technical Support: Check `src/lib/openai-client.ts` for implementation details*