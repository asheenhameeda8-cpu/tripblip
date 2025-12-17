import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CurrencyDollarIcon, CalculatorIcon, ChartBarIcon } from '@heroicons/react/24/outline';

/**
 * CostEstimator Component
 * Displays real-time cost estimates for day trips
 */
const CostEstimator = ({ adventure, participants = 1 }) => {
  const [costBreakdown, setCostBreakdown] = useState({
    activities: 0,
    food: 0,
    transportation: 0,
    total: 0
  });

  useEffect(() => {
    if (adventure) {
      calculateCosts(adventure, participants);
    }
  }, [adventure, participants]);

  const calculateCosts = (adv, numPeople) => {
    let activities = 0;
    let food = 0;
    let transportation = 0;

    // Calculate costs from adventure steps
    if (adv.steps && Array.isArray(adv.steps)) {
      adv.steps.forEach(step => {
        // Activity costs (venue entry, tickets, etc.)
        if (step.venue) {
          const priceLevel = step.venue.priceLevel || 2;
          // Price level: 1=$, 2=$$, 3=$$$, 4=$$$$
          const baseCost = [0, 10, 25, 50, 100][priceLevel] || 25;
          activities += baseCost * numPeople;
        }

        // Food costs (if step is restaurant/food venue)
        if (step.type === 'venue' && step.venue?.type?.includes('restaurant')) {
          const priceLevel = step.venue.priceLevel || 2;
          const mealCost = [0, 15, 30, 60, 120][priceLevel] || 30;
          food += mealCost * numPeople;
        }

        // Transportation costs
        if (step.travelDistance && step.travelMethod) {
          const distance = step.travelDistance / 1000; // Convert to km
          let costPerKm = 0;
          
          switch (step.travelMethod) {
            case 'walk':
            case 'bike':
              costPerKm = 0;
              break;
            case 'drive':
              costPerKm = 0.50; // Gas estimate
              break;
            case 'transit':
              costPerKm = 0.25; // Public transit
              break;
            case 'taxi':
            case 'uber':
              costPerKm = 2.50;
              break;
            default:
              costPerKm = 0.25;
          }
          
          transportation += distance * costPerKm * numPeople;
        }
      });
    }

    const total = activities + food + transportation;

    setCostBreakdown({
      activities: Math.round(activities),
      food: Math.round(food),
      transportation: Math.round(transportation),
      total: Math.round(total)
    });
  };

  const costItems = [
    {
      label: 'Activities',
      value: costBreakdown.activities,
      color: 'from-purple-500 to-purple-600',
      icon: ChartBarIcon
    },
    {
      label: 'Food & Drinks',
      value: costBreakdown.food,
      color: 'from-green-500 to-green-600',
      icon: CurrencyDollarIcon
    },
    {
      label: 'Transportation',
      value: costBreakdown.transportation,
      color: 'from-blue-500 to-blue-600',
      icon: CalculatorIcon
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-modern"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold gradient-text flex items-center gap-2">
          <CurrencyDollarIcon className="w-6 h-6" />
          Cost Estimate
        </h3>
        {participants > 1 && (
          <span className="text-sm text-gray-400">
            {participants} {participants === 1 ? 'person' : 'people'}
          </span>
        )}
      </div>

      {/* Cost Breakdown */}
      <div className="space-y-4 mb-6">
        {costItems.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-gradient-to-r ${item.color} opacity-20`}>
                <item.icon className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-gray-200">{item.label}</span>
            </div>
            <span className="text-xl font-bold text-white">
              ${item.value}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Total */}
      <div className="pt-4 border-t border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold text-gray-300">Total Estimated Cost</span>
          <motion.span
            className="text-3xl font-bold gradient-text"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            ${costBreakdown.total}
          </motion.span>
        </div>
        <p className="text-sm text-gray-400 mt-2">
          Per {participants === 1 ? 'person' : `group of ${participants}`}
        </p>
      </div>

      {/* Cost per person if multiple participants */}
      {participants > 1 && (
        <div className="mt-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-green-300">Per Person</span>
            <span className="text-lg font-bold text-green-300">
              ${Math.round(costBreakdown.total / participants)}
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default CostEstimator;

