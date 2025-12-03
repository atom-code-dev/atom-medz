import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@atommedz.com',
      name: 'Admin User',
      role: 'admin',
      pin: '0000',
      userSettings: {
        create: {
          theme: 'light',
          lockTimeout: 300,
          autoLock: true,
        },
      },
    },
  });

  const staffUser = await prisma.user.create({
    data: {
      email: 'staff@atommedz.com',
      name: 'Staff User',
      role: 'staff',
      pin: '1234',
      userSettings: {
        create: {
          theme: 'light',
          lockTimeout: 600,
          autoLock: true,
        },
      },
    },
  });

  // Create store settings
  const storeSettings = await prisma.storeSettings.create({
    data: {
      storeName: 'AtomMedz Pharmacy',
      address: '123 Medical Street, Healthcare City, Mumbai 400001',
      phone: '+91 22 1234 5678',
      email: 'info@atommedz.com',
      currency: 'INR',
    },
  });

  // Create customers
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        name: 'Rajesh Kumar',
        email: 'rajesh.kumar@email.com',
        phone: '+91 98765 43210',
        address: '456 Patient Lane, Mumbai 400002',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Priya Sharma',
        email: 'priya.sharma@email.com',
        phone: '+91 87654 32109',
        address: '789 Wellness Road, Mumbai 400003',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Amit Patel',
        email: 'amit.patel@email.com',
        phone: '+91 76543 21098',
        address: '321 Health Avenue, Mumbai 400004',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Sunita Reddy',
        email: 'sunita.reddy@email.com',
        phone: '+91 65432 10987',
        address: '654 Care Street, Mumbai 400005',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Vikram Singh',
        email: 'vikram.singh@email.com',
        phone: '+91 54321 09876',
        address: '987 Medical Plaza, Mumbai 400006',
      },
    }),
  ]);

  // Create inventory items
  const inventoryItems = await Promise.all([
    prisma.inventory.create({
      data: {
        name: 'Paracetamol 500mg',
        description: 'Fever and pain relief tablets',
        sku: 'PARA001',
        price: 15.50,
        stock: 100,
        category: 'Analgesics',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Amoxicillin 250mg',
        description: 'Antibiotic capsules',
        sku: 'AMOX001',
        price: 85.00,
        stock: 50,
        category: 'Antibiotics',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Ibuprofen 400mg',
        description: 'Anti-inflammatory tablets',
        sku: 'IBUP001',
        price: 25.00,
        stock: 75,
        category: 'Analgesics',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Cetirizine 10mg',
        description: 'Antihistamine tablets',
        sku: 'CETI001',
        price: 35.00,
        stock: 60,
        category: 'Antihistamines',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Omeprazole 20mg',
        description: 'Acid reflux capsules',
        sku: 'OMEP001',
        price: 45.00,
        stock: 40,
        category: 'Antacids',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Metformin 500mg',
        description: 'Diabetes medication',
        sku: 'METF001',
        price: 12.00,
        stock: 200,
        category: 'Diabetes',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Atorvastatin 10mg',
        description: 'Cholesterol medication',
        sku: 'ATOR001',
        price: 55.00,
        stock: 30,
        category: 'Cardiovascular',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Vitamin D3 1000 IU',
        description: 'Vitamin D supplement',
        sku: 'VITD001',
        price: 20.00,
        stock: 150,
        category: 'Supplements',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Aspirin 75mg',
        description: 'Blood thinner tablets',
        sku: 'ASPI001',
        price: 18.00,
        stock: 80,
        category: 'Cardiovascular',
      },
    }),
    prisma.inventory.create({
      data: {
        name: 'Cough Syrup 100ml',
        description: 'Dry cough relief syrup',
        sku: 'COUG001',
        price: 65.00,
        stock: 25,
        category: 'Cough & Cold',
      },
    }),
  ]);

  // Create taxes
  const gstTax = await prisma.tax.create({
    data: {
      name: 'GST',
      description: 'Goods and Services Tax',
      enabled: true,
      taxRates: {
        create: [
          { name: 'CGST', rate: 9.0, type: 'percentage' },
          { name: 'SGST', rate: 9.0, type: 'percentage' },
        ],
      },
    },
  });

  // Create bills
  const bill1 = await prisma.bill.create({
    data: {
      billNumber: 'BILL-001',
      customerId: customers[0].id,
      totalAmount: 200.50,
      taxAmount: 36.09,
      discount: 0,
      finalAmount: 236.59,
      status: 'paid',
      staffId: staffUser.id,
      notes: 'Regular purchase',
      billItems: {
        create: [
          {
            inventoryId: inventoryItems[0].id,
            quantity: 2,
            unitPrice: 15.50,
            totalPrice: 31.00,
          },
          {
            inventoryId: inventoryItems[1].id,
            quantity: 1,
            unitPrice: 85.00,
            totalPrice: 85.00,
          },
          {
            inventoryId: inventoryItems[3].id,
            quantity: 2,
            unitPrice: 35.00,
            totalPrice: 70.00,
          },
          {
            inventoryId: inventoryItems[7].id,
            quantity: 1,
            unitPrice: 20.00,
            totalPrice: 20.00,
          },
        ],
      },
    },
  });

  const bill2 = await prisma.bill.create({
    data: {
      billNumber: 'BILL-002',
      customerId: customers[1].id,
      totalAmount: 135.00,
      taxAmount: 24.30,
      discount: 10.00,
      finalAmount: 149.30,
      status: 'paid',
      staffId: adminUser.id,
      notes: 'Senior citizen discount',
      billItems: {
        create: [
          {
            inventoryId: inventoryItems[2].id,
            quantity: 1,
            unitPrice: 25.00,
            totalPrice: 25.00,
          },
          {
            inventoryId: inventoryItems[4].id,
            quantity: 2,
            unitPrice: 45.00,
            totalPrice: 90.00,
          },
          {
            inventoryId: inventoryItems[9].id,
            quantity: 1,
            unitPrice: 20.00,
            totalPrice: 20.00,
          },
        ],
      },
    },
  });

  const bill3 = await prisma.bill.create({
    data: {
      billNumber: 'BILL-003',
      customerId: customers[2].id,
      totalAmount: 420.00,
      taxAmount: 75.60,
      discount: 0,
      finalAmount: 495.60,
      status: 'pending',
      staffId: staffUser.id,
      notes: 'Monthly medication supply',
      billItems: {
        create: [
          {
            inventoryId: inventoryItems[5].id,
            quantity: 10,
            unitPrice: 12.00,
            totalPrice: 120.00,
          },
          {
            inventoryId: inventoryItems[6].id,
            quantity: 3,
            unitPrice: 55.00,
            totalPrice: 165.00,
          },
          {
            inventoryId: inventoryItems[8].id,
            quantity: 5,
            unitPrice: 18.00,
            totalPrice: 90.00,
          },
          {
            inventoryId: inventoryItems[7].id,
            quantity: 2,
            unitPrice: 20.00,
            totalPrice: 40.00,
          },
        ],
      },
    },
  });

  const bill4 = await prisma.bill.create({
    data: {
      billNumber: 'BILL-004',
      customerId: customers[3].id,
      totalAmount: 85.00,
      taxAmount: 15.30,
      discount: 0,
      finalAmount: 100.30,
      status: 'paid',
      staffId: adminUser.id,
      notes: 'Cold and flu medication',
      billItems: {
        create: [
          {
            inventoryId: inventoryItems[3].id,
            quantity: 1,
            unitPrice: 35.00,
            totalPrice: 35.00,
          },
          {
            inventoryId: inventoryItems[9].id,
            quantity: 1,
            unitPrice: 65.00,
            totalPrice: 65.00,
          },
        ],
      },
    },
  });

  const bill5 = await prisma.bill.create({
    data: {
      billNumber: 'BILL-005',
      customerId: customers[4].id,
      totalAmount: 155.50,
      taxAmount: 27.99,
      discount: 5.00,
      finalAmount: 178.49,
      status: 'cancelled',
      staffId: staffUser.id,
      notes: 'Customer cancelled order',
      billItems: {
        create: [
          {
            inventoryId: inventoryItems[0].id,
            quantity: 3,
            unitPrice: 15.50,
            totalPrice: 46.50,
          },
          {
            inventoryId: inventoryItems[2].id,
            quantity: 2,
            unitPrice: 25.00,
            totalPrice: 50.00,
          },
          {
            inventoryId: inventoryItems[4].id,
            quantity: 1,
            unitPrice: 45.00,
            totalPrice: 45.00,
          },
        ],
      },
    },
  });

  console.log('Database seeded successfully!');
  console.log('Created users:', 2);
  console.log('Created customers:', 5);
  console.log('Created inventory items:', 10);
  console.log('Created bills:', 5);
  console.log('Created taxes:', 1);
  console.log('Created store settings:', 1);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });