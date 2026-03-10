import { EpisodeQuiz } from '../types';

export const episodeQuizzes: EpisodeQuiz[] = [
  // --- Glass Wallet: Privacy Chronicles ---
  {
    episodeId: 'gw-ep1',
    passThreshold: 2,
    questions: [
      {
        question: 'What is the core problem Alex discovers about public blockchains?',
        options: [
          'They are too slow for transactions',
          'Every transaction is visible to anyone',
          'They require KYC verification',
          'Gas fees are too expensive',
        ],
        correctIndex: 1,
      },
      {
        question: 'What do MEV bots do to regular users?',
        options: [
          'Help them get better prices',
          'Sandwich their trades for profit',
          'Provide liquidity to pools',
          'Speed up transaction confirmation',
        ],
        correctIndex: 1,
      },
      {
        question: 'According to the comic, privacy is not about hiding. It is about:',
        options: [
          'Breaking the law anonymously',
          'Avoiding all transactions',
          'Choosing what to reveal',
          'Using centralized exchanges',
        ],
        correctIndex: 2,
      },
    ],
  },

  // --- DeFi Unlocked: Episode 1 - The Pool ---
  {
    episodeId: 'du-ep1',
    passThreshold: 2,
    questions: [
      {
        question: 'What is a liquidity pool?',
        options: [
          'A savings account on a blockchain',
          'A smart contract holding paired token reserves for trading',
          'A group of validators staking tokens',
          'A bridge between two blockchains',
        ],
        correctIndex: 1,
      },
      {
        question: 'What risk do liquidity providers face when token prices diverge?',
        options: [
          'Smart contract hacking',
          'Network congestion',
          'Impermanent loss',
          'Slashing penalties',
        ],
        correctIndex: 2,
      },
      {
        question: 'How do AMMs determine token prices?',
        options: [
          'By checking a centralized oracle',
          'Through order book matching',
          'Using a mathematical formula based on reserve ratios',
          'Miners vote on the price',
        ],
        correctIndex: 2,
      },
    ],
  },

  // --- DeFi Unlocked: Episode 2 - The Lock ---
  {
    episodeId: 'du-ep2',
    passThreshold: 2,
    questions: [
      {
        question: 'What does "ve" stand for in veTokenomics?',
        options: [
          'Very efficient',
          'Vote escrowed',
          'Variable exchange',
          'Verified equity',
        ],
        correctIndex: 1,
      },
      {
        question: 'What happens when you lock tokens in a ve model?',
        options: [
          'They are burned permanently',
          'You get voting power and boosted rewards',
          'They are sent to the treasury',
          'You receive stablecoins in return',
        ],
        correctIndex: 1,
      },
      {
        question: 'Why do protocols use vote-locking mechanisms?',
        options: [
          'To increase transaction speed',
          'To reduce gas costs',
          'To align long-term holder incentives and reduce sell pressure',
          'To comply with regulations',
        ],
        correctIndex: 2,
      },
    ],
  },

  // --- DeFi Unlocked: Episode 3 - The Method ---
  {
    episodeId: 'du-ep3',
    passThreshold: 2,
    questions: [
      {
        question: 'What is the primary purpose of DeFi research methodology?',
        options: [
          'Finding tokens to buy',
          'Systematically evaluating protocol risk, mechanics, and opportunity',
          'Copying other traders',
          'Predicting token prices',
        ],
        correctIndex: 1,
      },
      {
        question: 'Which metric helps assess if a protocol is generating real usage?',
        options: [
          'Twitter followers',
          'Token price change',
          'Total Value Locked (TVL) and revenue',
          'Number of team members',
        ],
        correctIndex: 2,
      },
      {
        question: 'Why is smart contract audit status important in DeFi research?',
        options: [
          'It guarantees profits',
          'It means the team is well-funded',
          'It reduces the risk of exploits draining user funds',
          'It increases token price',
        ],
        correctIndex: 2,
      },
    ],
  },

  // --- DeFi Unlocked: Episode 4 - The Arena ---
  {
    episodeId: 'du-ep4',
    passThreshold: 2,
    questions: [
      {
        question: 'What makes perpetual futures different from traditional futures?',
        options: [
          'They are cheaper',
          'They have no expiry date',
          'They only work on Ethereum',
          'They require no collateral',
        ],
        correctIndex: 1,
      },
      {
        question: 'What is a funding rate in perpetual markets?',
        options: [
          'The fee to open a position',
          'A periodic payment between longs and shorts to keep price aligned',
          'The interest rate on borrowed funds',
          'The cost of gas for the transaction',
        ],
        correctIndex: 1,
      },
      {
        question: 'What happens when a leveraged position hits its liquidation price?',
        options: [
          'The user gets a margin call',
          'The position is automatically closed and collateral is seized',
          'The exchange adds more collateral',
          'Trading is paused for everyone',
        ],
        correctIndex: 1,
      },
    ],
  },

  // --- DeFi Unlocked: Episode 5 - The Future ---
  {
    episodeId: 'du-ep5',
    passThreshold: 2,
    questions: [
      {
        question: 'What is account abstraction designed to improve?',
        options: [
          'Block confirmation speed',
          'User experience by making wallets programmable',
          'Mining efficiency',
          'Token supply management',
        ],
        correctIndex: 1,
      },
      {
        question: 'Why are intent-based systems considered the future of DeFi?',
        options: [
          'They are regulated by governments',
          'Users express what they want and solvers find the optimal path',
          'They eliminate all smart contract risk',
          'They only work on Layer 2s',
        ],
        correctIndex: 1,
      },
      {
        question: 'What role do Layer 2 rollups play in the future of DeFi?',
        options: [
          'They replace Ethereum entirely',
          'They scale transactions while inheriting mainnet security',
          'They eliminate the need for validators',
          'They are only used for NFTs',
        ],
        correctIndex: 1,
      },
    ],
  },

  // --- Graveyard Chronicles: The Last Stand ---
  {
    episodeId: 'gc-ep1',
    passThreshold: 2,
    questions: [
      {
        question: 'What event triggers the story in Graveyard Chronicles?',
        options: [
          'A new token launch',
          'The bear market hits and protocols are declared dead',
          'A smart contract exploit',
          'A governance vote fails',
        ],
        correctIndex: 1,
      },
      {
        question: 'How do the twelve protocols respond to THE BEAR?',
        options: [
          'They shut down operations',
          'They merge into one protocol',
          'They refuse to stop building and fight back',
          'They migrate to a different chain',
        ],
        correctIndex: 2,
      },
      {
        question: 'What is the core message of the Graveyard Chronicles?',
        options: [
          'Bear markets destroy all projects',
          'Only well-funded projects survive',
          'Resistance and building through adversity defines real protocols',
          'Crypto is too risky to invest in',
        ],
        correctIndex: 2,
      },
    ],
  },
];

export function getQuizForEpisode(episodeId: string): EpisodeQuiz | undefined {
  return episodeQuizzes.find(q => q.episodeId === episodeId);
}
