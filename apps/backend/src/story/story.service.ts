import { CardInteractionType } from "../generated/prisma/enums.js";
import { prisma } from "../infra/db/prisma.js";
import { truncatePreview, type ValidatedCreateStory } from "./story.validation.js";

export async function createStoryWithCards(input: ValidatedCreateStory) {
  return prisma.$transaction(async (tx) => {
    return tx.story.create({
      data: {
        title: input.title,
        rawText: input.rawText ?? null,
        cards: {
          create: input.cards.map((card) => ({
            content: card.content,
            order: card.order,
            interactionType: CardInteractionType.CHOICE,
            choices: {
              create: card.choices.map((ch) => ({ text: ch.text })),
            },
          })),
        },
      },
      select: {
        id: true,
        title: true,
      },
    });
  });
}

export type StoryFeedItem = {
  id: string;
  title: string;
  preview: string;
  cardCount: number;
};

export async function listStoriesForFeed(): Promise<StoryFeedItem[]> {
  const rows = await prisma.story.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      rawText: true,
      _count: { select: { cards: true } },
      cards: {
        take: 1,
        orderBy: { order: "asc" },
        select: { content: true },
      },
    },
  });

  return rows.map((s) => {
    const fromRaw = s.rawText?.trim();
    const fromCard = s.cards[0]?.content;
    const previewSource = fromRaw && fromRaw.length > 0 ? fromRaw : (fromCard ?? "");
    return {
      id: s.id,
      title: s.title,
      preview: truncatePreview(previewSource),
      cardCount: s._count.cards,
    };
  });
}

export type StoryDetail = {
  id: string;
  title: string;
  cards: {
    id: string;
    order: number;
    content: string;
    interactionType: CardInteractionType;
    choices: { id: string; text: string }[];
  }[];
};

export async function getStoryDetailById(id: string): Promise<StoryDetail | null> {
  const story = await prisma.story.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      cards: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          order: true,
          content: true,
          interactionType: true,
          choices: {
            orderBy: { id: "asc" },
            select: { id: true, text: true },
          },
        },
      },
    },
  });

  return story;
}
