import { Crop } from './types';

/**
 * This is a pre-computed, rule-based dataset for offline crop recommendations.
 * It serves as a reliable fallback when both internet and cached AI results are unavailable.
 * The keys (e.g., "Loamy", "Clay") are soil types used to look up recommendations.
 */
export const offlineCropRecommendations: { [soilType: string]: Crop[] } = {
  "Loamy": [
    {
      cropName: 'Wheat',
      reasoning: 'Loamy soil provides good drainage and nutrient retention, ideal for wheat cultivation.',
      expectedYield: '2.5-3 tons/acre',
      profitMargin: 'Approx. 50-60%',
    },
    {
      cropName: 'Corn (Maize)',
      reasoning: 'Corn thrives in well-drained loamy soils that warm up quickly.',
      expectedYield: '3-4 tons/acre',
      profitMargin: 'Approx. 45-55%',
    },
  ],
  "Clay": [
    {
      cropName: 'Rice',
      reasoning: 'Clay soil has high water-holding capacity, which is excellent for paddy fields.',
      expectedYield: '2-2.5 tons/acre',
      profitMargin: 'Approx. 40-50%',
    },
    {
      cropName: 'Sugarcane',
      reasoning: 'Sugarcane grows well in heavy clay soils, provided there is adequate drainage.',
      expectedYield: '30-40 tons/acre',
      profitMargin: 'Approx. 55-65%',
    },
  ],
  "Sandy": [
    {
      cropName: 'Groundnut (Peanut)',
      reasoning: 'Sandy soil allows for easy peg penetration, which is crucial for groundnut development.',
      expectedYield: '1-1.5 tons/acre',
      profitMargin: 'Approx. 50-60%',
    },
    {
      cropName: 'Millet (Bajra)',
      reasoning: 'Millet is drought-tolerant and performs well in sandy soils with low water retention.',
      expectedYield: '0.8-1.2 tons/acre',
      profitMargin: 'Approx. 40-50%',
    },
  ],
  "Silty": [
    {
      cropName: 'Jute',
      reasoning: 'Silty soil, common in river deltas, is fertile and ideal for jute cultivation.',
      expectedYield: '1.5-2 tons/acre',
      profitMargin: 'Approx. 45-55%',
    }
  ],
  "Alluvial": [
      {
          cropName: 'Potato',
          reasoning: 'Alluvial soils are rich and well-drained, providing excellent conditions for tuber crops like potatoes.',
          expectedYield: '10-15 tons/acre',
          profitMargin: 'Approx. 50-70%',
      }
  ],
  "Black Soil": [
      {
          cropName: 'Cotton',
          reasoning: 'Black soil (regur) is famous for its moisture-retentive properties, making it perfect for cotton.',
          expectedYield: '0.5-0.8 tons/acre',
          profitMargin: 'Approx. 60-70%',
      },
      {
          cropName: 'Soybean',
          reasoning: 'Soybean thrives in the fertile and water-retentive black soils of central India.',
          expectedYield: '1-1.5 tons/acre',
          profitMargin: 'Approx. 50-60%',
      }
  ],
  "Red Soil": [
      {
          cropName: 'Ragi (Finger Millet)',
          reasoning: 'Red soils are often less fertile, but Ragi is a hardy crop that performs well in such conditions.',
          expectedYield: '0.8-1 tons/acre',
          profitMargin: 'Approx. 40-50%',
      }
  ]
};
