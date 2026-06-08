import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MD_FILE = path.join(__dirname, '..', 'Kidney-Friendly Low-Carb Dinners.md');

const app = express();
app.use(cors());
app.use(express.json());

function parseRecipes(md) {
  const recipes = [];
  // Split on level-2 headers
  const sections = md.split(/\n(?=## )/);
  for (const section of sections) {
    const titleMatch = section.match(/^## (?:\d+\.\s+)?(.+)/);
    if (!titleMatch) continue;
    const title = titleMatch[1].trim();

    const metaMatch = section.match(/\*\*Servings:\*\*\s*([^|]+)\|\s*\*\*Net carbs:\*\*\s*([^|]+)\|\s*\*\*Protein:\*\*\s*(.+)/);
    const servings = metaMatch ? metaMatch[1].trim() : '';
    const netCarbs = metaMatch ? metaMatch[2].trim() : '';
    const protein = metaMatch ? metaMatch[3].trim() : '';

    const ingredientsMatch = section.match(/\*\*Ingredients:\*\*\n([\s\S]+?)(?=\*\*Instructions:\*\*)/);
    const ingredients = ingredientsMatch
      ? ingredientsMatch[1].trim().split('\n').map(l => l.replace(/^-\s*/, '').trim()).filter(Boolean)
      : [];

    const instructionsMatch = section.match(/\*\*Instructions:\*\*\n([\s\S]+?)(?=\n---|\n\*Recipes|\n## |$)/);
    const instructions = instructionsMatch
      ? instructionsMatch[1].trim().split('\n').map(l => l.replace(/^\d+\.\s*/, '').trim()).filter(Boolean)
      : [];

    recipes.push({ title, servings, netCarbs, protein, ingredients, instructions, raw: section });
  }
  return recipes;
}

// GET all recipes
app.get('/api/recipes', (req, res) => {
  const md = fs.readFileSync(MD_FILE, 'utf8');
  res.json(parseRecipes(md));
});

// POST add recipe manually
app.post('/api/recipes', (req, res) => {
  const { title, servings, netCarbs, protein, ingredients, instructions } = req.body;
  if (!title || !ingredients?.length || !instructions?.length) {
    return res.status(400).json({ error: 'title, ingredients, and instructions are required' });
  }

  const ingredientList = ingredients.map(i => `- ${i}`).join('\n');
  const instructionList = instructions.map((s, i) => `${i + 1}. ${s}`).join('\n');
  const meta = [servings && `**Servings:** ${servings}`, netCarbs && `**Net carbs:** ${netCarbs}`, protein && `**Protein:** ${protein}`]
    .filter(Boolean).join(' | ');

  const block = `\n## ${title}\n\n${meta ? meta + '\n\n' : ''}**Ingredients:**\n${ingredientList}\n\n**Instructions:**\n${instructionList}\n\n---\n`;

  let md = fs.readFileSync(MD_FILE, 'utf8');
  // Remove trailing update line if present
  md = md.replace(/\n\*Recipes updated:.*$/m, '');
  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  fs.writeFileSync(MD_FILE, md.trimEnd() + '\n' + block + `\n*Recipes updated: ${today}*`);
  res.json({ success: true });
});


const PORT = 3001;
app.listen(PORT, () => console.log(`Recipe API running on http://localhost:${PORT}`));
