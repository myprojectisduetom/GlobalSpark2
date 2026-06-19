import { ShipmentData, SimilarQuoteResult } from '@/types/shipment';
import { HISTORICAL_QUOTES } from '../data/historicalQuotes';

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s,.-]+/)
    .filter(Boolean);
}

function cosineSimilarity(
  a: string[],
  b: string[]
): number {

  const vocabulary = [...new Set([...a, ...b])];

  const vecA = vocabulary.map(
    word => a.filter(t => t === word).length
  );

  const vecB = vocabulary.map(
    word => b.filter(t => t === word).length
  );

  const dot = vecA.reduce(
    (sum, val, i) => sum + val * vecB[i],
    0
  );

  const magA = Math.sqrt(
    vecA.reduce((s, v) => s + v * v, 0)
  );

  const magB = Math.sqrt(
    vecB.reduce((s, v) => s + v * v, 0)
  );

  if (magA === 0 || magB === 0)
    return 0;

  return dot / (magA * magB);
}

export function findSimilarQuotes(
  shipment: ShipmentData
): SimilarQuoteResult {

  const queryText = [
    shipment.origin?.port,
    shipment.destination?.port,
    shipment.commodity,
    shipment.transportMode,
    shipment.incoterms
  ]
    .filter(Boolean)
    .join(' ');

  const queryTokens =
    tokenize(queryText);

  const matches =
    HISTORICAL_QUOTES.map(q => {

      const historicalText = [
        q.origin,
        q.destination,
        q.commodity
      ].join(' ');

      const similarity =
        cosineSimilarity(
          queryTokens,
          tokenize(historicalText)
        );

      return {
        ...q,
        similarity
      };
    })
      .sort(
        (a, b) =>
          b.similarity - a.similarity
      )
      .slice(0, 3);

  const averagePrice =
    matches.length > 0
      ? Math.round(
          matches.reduce(
            (sum, m) => sum + m.amount,
            0
          ) / matches.length
        )
      : null;

  return {
    averagePrice,
    similarCount: matches.length,
    benchmarkMessage:
      `${matches.length} AI-similar shipments found`,
    matches
  };
}