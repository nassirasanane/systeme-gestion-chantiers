// scripts/seed-minimal.js
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function seedMinimal() {
  try {
    console.log('🌱 Création de données minimales...')

    // 1. Créer des techniciens
    const chef = await prisma.technicien.create({
      data: {
        nom: 'Dupont',
        prenom: 'Jean',
        specialite: 'Soudure',
        statut: 'disponible'
      }
    })

    const technicien2 = await prisma.technicien.create({
      data: {
        nom: 'Martin',
        prenom: 'Marie',
        specialite: 'Mécanique',
        statut: 'disponible'
      }
    })

    console.log('✅ Techniciens créés')

    // 2. Créer un utilisateur pour les chantiers
    let user;
    try {
      user = await prisma.user.create({
        data: {
          email: 'test@example.com',
          name: 'Test User',
          password: 'hashedpassword'
        }
      })
    } catch (error) {
      if (error.code === 'P2002') {
        user = await prisma.user.findUnique({
          where: { email: 'test@example.com' }
        })
      } else {
        throw error;
      }
    }

    console.log('✅ Utilisateur créé')

    // 3. Créer une équipe simple
    const equipe = await prisma.equipe.create({
      data: {
        nom: 'Équipe Test',
        specialite: 'Soudure',
        chefEquipeId: chef.id,
        nombreMembres: 2,
        statut: 'active'
      }
    })

    console.log('✅ Équipe créée')
    console.log('\n🎉 Données minimales créées avec succès!')

  } catch (error) {
    console.error('❌ Erreur:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

seedMinimal()