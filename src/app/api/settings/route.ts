import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Get store settings
    const storeSettings = await db.storeSettings.findFirst();
    
    // Get tax settings
    const taxes = await db.tax.findMany({
      include: {
        taxRates: true
      }
    });

    // Get user settings (for the current user - we'll use the first user for now)
    const user = await db.user.findFirst();
    let userSettings: any = null;
    if (user) {
      userSettings = await db.userSettings.findUnique({
        where: { userId: user.id }
      });
    }

    // Get bill format settings
    const billFormat = await db.billFormat.findFirst();

    return NextResponse.json({
      store: storeSettings,
      taxes: taxes,
      userSettings: userSettings,
      billFormat: billFormat
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('PUT request body:', body);
    const { store, taxes, userSettings, billFormat } = body;

    // Update store settings
    if (store) {
      console.log('Updating store settings:', store);
      await db.storeSettings.upsert({
        where: { id: store.id || 'default' },
        update: {
          storeName: store.storeName,
          address: store.address,
          phone: store.phone,
          email: store.email,
          currency: store.currency
        },
        create: {
          id: 'default',
          storeName: store.storeName,
          address: store.address,
          phone: store.phone,
          email: store.email,
          currency: store.currency
        }
      });
      console.log('Store settings updated successfully');
    }

    // Update tax settings
    if (taxes) {
      console.log('Updating tax settings:', taxes);
      
      // Get all existing tax IDs from the database
      const existingTaxes = await db.tax.findMany();
      const existingTaxIds = new Set(existingTaxes.map(tax => tax.id));
      const updatedTaxIds = new Set(taxes.map(tax => tax.id));
      
      // Delete taxes that are no longer in the updated list
      const taxesToDelete = existingTaxes.filter(tax => !updatedTaxIds.has(tax.id));
      if (taxesToDelete.length > 0) {
        console.log('Deleting taxes:', taxesToDelete);
        
        // First, delete all tax rates for the taxes to be deleted
        const taxIdsToDelete = taxesToDelete.map(tax => tax.id);
        await db.taxRate.deleteMany({
          where: {
            taxId: {
              in: taxIdsToDelete
            }
          }
        });
        
        // Then delete the taxes
        await db.tax.deleteMany({
          where: {
            id: {
              in: taxIdsToDelete
            }
          }
        });
      }
      
      // Update or create taxes
      for (const tax of taxes) {
        await db.tax.upsert({
          where: { id: tax.id },
          update: {
            name: tax.name,
            description: tax.description,
            enabled: tax.enabled
          },
          create: {
            id: tax.id,
            name: tax.name,
            description: tax.description,
            enabled: tax.enabled
          }
        });

        // Get existing tax rates for this tax
        const existingRates = await db.taxRate.findMany({
          where: { taxId: tax.id }
        });

        // Update or create tax rates
        if (tax.rates) {
          const processedRateIds = new Set();
          
          for (const rate of tax.rates) {
            await db.taxRate.upsert({
              where: { id: rate.id },
              update: {
                name: rate.name,
                rate: rate.rate,
                type: rate.type
              },
              create: {
                id: rate.id,
                taxId: tax.id,
                name: rate.name,
                rate: rate.rate,
                type: rate.type
              }
            });
            processedRateIds.add(rate.id);
          }

          // Delete tax rates that are no longer in the updated list
          const ratesToDelete = existingRates.filter(rate => !processedRateIds.has(rate.id));
          if (ratesToDelete.length > 0) {
            await db.taxRate.deleteMany({
              where: {
                id: {
                  in: ratesToDelete.map(rate => rate.id)
                }
              }
            });
          }
        }
      }
      console.log('Tax settings updated successfully');
    }

    // Update user settings
    if (userSettings) {
      console.log('Updating user settings:', userSettings);
      const user = await db.user.findFirst();
      if (user) {
        await db.userSettings.upsert({
          where: { userId: user.id },
          update: {
            theme: userSettings.theme,
            lockTimeout: userSettings.lockTimeout,
            autoLock: userSettings.autoLock,
            notifications: userSettings.notifications,
            autoBackup: userSettings.autoBackup,
            dateFormat: userSettings.dateFormat,
            sidebarCollapsed: userSettings.sidebarCollapsed
          },
          create: {
            userId: user.id,
            theme: userSettings.theme,
            lockTimeout: userSettings.lockTimeout,
            autoLock: userSettings.autoLock,
            notifications: userSettings.notifications,
            autoBackup: userSettings.autoBackup,
            dateFormat: userSettings.dateFormat,
            sidebarCollapsed: userSettings.sidebarCollapsed
          }
        });
        console.log('User settings updated successfully');
      }
    }

    // Update bill format settings
    if (billFormat) {
      console.log('Updating bill format settings:', billFormat);
      await db.billFormat.upsert({
        where: { id: billFormat.id || 'default' },
        update: {
          headerText: billFormat.headerText,
          footerText: billFormat.footerText,
          showLogo: billFormat.showLogo,
          showStoreDetails: billFormat.showStoreDetails,
          showCustomerDetails: billFormat.showCustomerDetails,
          showTaxBreakdown: billFormat.showTaxBreakdown,
          showPaymentDetails: billFormat.showPaymentDetails,
          paperSize: billFormat.paperSize,
          orientation: billFormat.orientation,
          fontSize: billFormat.fontSize,
          colorScheme: billFormat.colorScheme,
          logo: billFormat.logo
        },
        create: {
          id: 'default',
          headerText: billFormat.headerText,
          footerText: billFormat.footerText,
          showLogo: billFormat.showLogo,
          showStoreDetails: billFormat.showStoreDetails,
          showCustomerDetails: billFormat.showCustomerDetails,
          showTaxBreakdown: billFormat.showTaxBreakdown,
          showPaymentDetails: billFormat.showPaymentDetails,
          paperSize: billFormat.paperSize,
          orientation: billFormat.orientation,
          fontSize: billFormat.fontSize,
          colorScheme: billFormat.colorScheme,
          logo: billFormat.logo
        }
      });
      console.log('Bill format settings updated successfully');
    }

    return NextResponse.json({ message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}