
// import { elasticClient } from "./elastic.client";

// // Define the type for Elasticsearch hit
// interface SkillHit {
//   _source: {
//     id: string;
//     name: string;
//   };
// }

// export class SkillSearchRepository {
//   async searchSkills(query?: string) {
//     try {
//       let searchBody: any;
      
//       if (query && query.trim() !== '') {
//         // Use wildcard search for partial matching (works with text fields)
//         searchBody = {
//           query: {
//             wildcard: {
//               name: {
//                 value: `*${query.trim()}*`
//               }
//             }
//           }
//         };
//         console.log(`🔍 Searching for: "${query}"`);
//       } else {
//         // Return all skills when no query
//         searchBody = {
//           query: {
//             match_all: {}
//           }
//         };
//       }

//       // Execute search
//       const result = await elasticClient.search({
//         index: 'skills',
//         body: searchBody,
//         size: 100
//       });

//       // For Elasticsearch client v8+, hits are directly on result.hits
//       const hits = (result.hits?.hits || []) as SkillHit[];
//       console.log(`✅ Found ${hits.length} skills`);
      
//       return hits.map(hit => hit._source);
      
//     } catch (error) {
//       console.error('❌ Search error:', error);
//       return [];
//     }
//   }

//   async indexSkill(skill: { id: string; name: string }) {
//     await elasticClient.index({
//       index: 'skills',
//       id: skill.id,
//       document: skill
//     });
//   }

//   async deleteSkill(id: string) {
//     await elasticClient.delete({
//       index: 'skills',
//       id
//     });
//   }
// }

// Import your Prisma service/client instead of elasticClient
import { prisma } from '../db/prisma'; // Adjust path based on your setup

interface Skill {
  id: string;
  name: string;
}

export class SkillSearchRepository {
  async searchSkills(query?: string) {
    try {
      // If search query provided, filter by name
      if (query && query.trim() !== '') {
        const skills = await prisma.skill.findMany({
          where: {
            name: {
              contains: query.trim(),
              mode: 'insensitive' // Case insensitive search
            }
          },
          orderBy: {
            name: 'asc'
          }
        });
        
        console.log(`✅ Found ${skills.length} skills matching: "${query}"`);
        return skills;
      }
      
      // No query - return all skills
      const skills = await prisma.skill.findMany({
        orderBy: {
          name: 'asc'
        }
      });
      
      console.log(`✅ Found ${skills.length} skills`);
      return skills;
      
    } catch (error) {
      console.error('❌ Database query error:', error);
      return [];
    }
  }

  // Remove or comment out these methods if no longer needed
  // async indexSkill(skill: { id: string; name: string }) { ... }
  // async deleteSkill(id: string) { ... }
}