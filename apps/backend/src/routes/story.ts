import { Router } from "express";
import {
  createStoryWithCards,
  getStoryDetailById,
  listStoriesForFeed,
} from "../story/story.service.js";
import { validateCreateStoryBody } from "../story/story.validation.js";

export const storyRouter = Router();

storyRouter.post("/", async (req, res) => {
  try {
    const parsed = validateCreateStoryBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.message });
      return;
    }

    const created = await createStoryWithCards(parsed.value);
    res.status(201).json(created);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create story";
    res.status(500).json({ error: message });
  }
});

storyRouter.get("/", async (_req, res) => {
  try {
    const stories = await listStoriesForFeed();
    res.json(stories);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list stories";
    res.status(500).json({ error: message });
  }
});

storyRouter.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const story = await getStoryDetailById(id);
    if (!story) {
      res.status(404).json({ error: "Story not found" });
      return;
    }
    res.json(story);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch story";
    res.status(500).json({ error: message });
  }
});
