// import { elasticClient } from "./elastic.client";


// export async function initElasticsearch() {
//   try {
//     // 1️⃣ Check if ES is reachable
//     await elasticClient.ping();

//     // 2️⃣ Check if "skills" index exists
//     const exists = await elasticClient.indices.exists({
//       index: 'skills'
//     });

//     // 3️⃣ If not exists, create it
//     if (!exists) {
//       await elasticClient.indices.create({
//         index: 'skills',
//         mappings: {
//           properties: {
//             id: { type: 'keyword' },
//             name: { type: 'text' }
//           }
//         }
//       });

//       console.log('Skills index created');
//     } else {
//       console.log('Skills index already exists');
//     }

//   } catch (error) {
//     console.error('Elasticsearch initialization failed:', error);
//     throw error;
//   }
// }
