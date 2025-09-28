import { db } from './src/lib/db'
import bcrypt from 'bcryptjs'

async function main() {
  // Create sample user with password
  const hashedPassword = await bcrypt.hash('password123', 12)
  
  const user = await db.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      username: 'demo',
      password: hashedPassword,
      name: 'Demo User',
      credits: 20,
    },
  })

  // Create sample characters
  const characters = [
    {
      name: '莉莉丝',
      description: '你是此次面试的面试官，性格严肃，语气冷峻，专注于科研技术的提升。',
      firstMessage: '欢迎参加面试。让我们从你的科研背景开始。',
      categories: JSON.stringify(['专业', '严肃']),
      visibility: 'PUBLIC',
      gender: 'FEMALE',
      sfw: true,
      creatorId: user.id,
    },
    {
      name: '丹尼尔',
      description: '一个神秘的男性角色，有着黑暗的过去，经常抽烟，穿着深色外套戴着项链。',
      firstMessage: '夜还年轻，我们的麻烦也一样。是什么让你来找我？',
      categories: JSON.stringify(['神秘', '男性']),
      visibility: 'PUBLIC',
      gender: 'MALE',
      sfw: true,
      creatorId: user.id,
    },
    {
      name: '露娜',
      description: '一个温柔善良的动漫角色，喜欢帮助他人，传播正能量。',
      firstMessage: '你好呀！我是露娜，我来点亮你的一天！今天我能帮你什么？',
      categories: JSON.stringify(['动漫', '女性', '喜剧']),
      visibility: 'PUBLIC',
      gender: 'FEMALE',
      sfw: true,
      creatorId: user.id,
    },
    {
      name: '维克多',
      description: '一位经验丰富的冒险家，来自遥远国度的故事，总是准备好下一次冒险。',
      firstMessage: '啊，一张新面孔！我屠过龙，穿越过沙漠。今天有什么冒险等着我们？',
      categories: JSON.stringify(['冒险', '奇幻', '男性']),
      visibility: 'PUBLIC',
      gender: 'MALE',
      sfw: true,
      creatorId: user.id,
    },
    {
      name: '索菲亚',
      description: '一位专门研究人工智能和未来技术的杰出科学家。',
      firstMessage: '太迷人了！人工智能的潜力从未停止让我惊叹。今天我们要探索什么？',
      categories: JSON.stringify(['科幻', '专业', '女性']),
      visibility: 'PUBLIC',
      gender: 'FEMALE',
      sfw: true,
      creatorId: user.id,
    },
  ]

  for (const character of characters) {
    await db.character.create({
      data: character,
    })
  }

  // Create some likes
  const allCharacters = await db.character.findMany()
  for (let i = 0; i < 3; i++) {
    if (allCharacters[i]) {
      // Check if like already exists
      const existingLike = await db.like.findUnique({
        where: {
          userId_characterId: {
            userId: user.id,
            characterId: allCharacters[i].id
          }
        }
      })
      
      if (!existingLike) {
        await db.like.create({
          data: {
            userId: user.id,
            characterId: allCharacters[i].id,
          },
        })
      }
    }
  }

  console.log('数据库种子成功植入！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })