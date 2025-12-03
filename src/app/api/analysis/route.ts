import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || '6months';

    // Calculate date range based on timeRange
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '1month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case '3months':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case '6months':
        startDate.setMonth(now.getMonth() - 6);
        break;
      case '1year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 6);
    }

    // Fetch all necessary data
    const [bills, customers, inventory, billItems] = await Promise.all([
      db.bill.findMany({
        include: {
          customer: true,
          billItems: {
            include: {
              inventory: true
            }
          }
        },
        where: {
          createdAt: {
            gte: startDate
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      db.customer.findMany({
        include: {
          bills: {
            where: {
              createdAt: {
                gte: startDate
              }
            }
          }
        }
      }),
      db.inventory.findMany(),
      db.billItem.findMany({
        include: {
          inventory: true,
          bill: true
        },
        where: {
          bill: {
            createdAt: {
              gte: startDate
            }
          }
        }
      })
    ]);

    // Calculate key metrics
    const totalRevenue = bills.reduce((sum, bill) => sum + bill.finalAmount, 0);
    const totalProfit = bills.reduce((sum, bill) => sum + (bill.finalAmount - bill.taxAmount), 0);
    const totalCustomers = customers.length;
    const totalOrders = bills.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Calculate growth rate (compare with previous period)
    const previousStartDate = new Date(startDate);
    const previousEndDate = new Date(startDate);
    previousEndDate.setDate(previousEndDate.getDate() - 1);
    
    switch (timeRange) {
      case '1month':
        previousStartDate.setMonth(previousStartDate.getMonth() - 1);
        break;
      case '3months':
        previousStartDate.setMonth(previousStartDate.getMonth() - 3);
        break;
      case '6months':
        previousStartDate.setMonth(previousStartDate.getMonth() - 6);
        break;
      case '1year':
        previousStartDate.setFullYear(previousStartDate.getFullYear() - 1);
        break;
    }

    const previousBills = await db.bill.findMany({
      where: {
        createdAt: {
          gte: previousStartDate,
          lt: startDate
        }
      }
    });

    const previousRevenue = previousBills.reduce((sum, bill) => sum + bill.finalAmount, 0);
    const growthRate = previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0;

    // Generate monthly revenue data
    const monthlyData: Array<{ month: string; revenue: number; expenses: number; profit: number }> = [];
    const currentDate = new Date(startDate);
    
    for (let i = 0; i < 12; i++) {
      const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const monthBills = bills.filter(bill => {
        const billDate = new Date(bill.createdAt);
        return billDate >= monthStart && billDate <= monthEnd;
      });
      
      const monthRevenue = monthBills.reduce((sum, bill) => sum + bill.finalAmount, 0);
      const monthProfit = monthBills.reduce((sum, bill) => sum + (bill.finalAmount - bill.taxAmount), 0);
      const monthExpenses = monthRevenue - monthProfit;
      
      monthlyData.push({
        month: monthStart.toLocaleDateString('en-US', { month: 'short' }),
        revenue: monthRevenue,
        expenses: monthExpenses,
        profit: monthProfit
      });
      
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    // Calculate sales data by product
    const productSales = {};
    billItems.forEach(item => {
      const productName = item.inventory.name;
      if (!productSales[productName]) {
        productSales[productName] = {
          name: productName,
          sales: 0,
          revenue: 0
        };
      }
      productSales[productName].sales += item.quantity;
      productSales[productName].revenue += item.totalPrice;
    });

    const salesData = Object.values(productSales)
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, 8);

    // Calculate category data
    const categorySales = {};
    billItems.forEach(item => {
      const category = item.inventory.category || 'Uncategorized';
      if (!categorySales[category]) {
        categorySales[category] = {
          name: category,
          value: 0
        };
      }
      categorySales[category].value += item.totalPrice;
    });

    const totalCategorySales = Object.values(categorySales).reduce((sum: number, item: any) => sum + item.value, 0);
    const categoryData = totalCategorySales > 0 ? Object.values(categorySales).map((item: any) => ({
      name: item.name,
      value: Math.round((item.value / totalCategorySales) * 100),
      color: getCategoryColor(item.name)
    })) : [];

    // Calculate customer analytics
    const customerAnalytics = customers.map(customer => {
      const customerBills = bills.filter(bill => bill.customerId === customer.id);
      const totalSpent = customerBills.reduce((sum, bill) => sum + bill.finalAmount, 0);
      const visits = customerBills.length;
      
      return {
        name: customer.name,
        visits,
        spent: totalSpent
      };
    }).sort((a, b) => b.spent - a.spent).slice(0, 5);

    // Calculate performance metrics
    const paidBills = bills.filter(bill => bill.status === 'paid');
    const customerSatisfaction = paidBills.length > 0 ? 89.2 : 0; // Mock calculation
    const inventoryAccuracy = 94.5; // Mock calculation
    const avgDeliveryTime = 2.3; // Mock calculation
    const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

    return NextResponse.json({
      stats: {
        totalRevenue,
        totalProfit,
        totalCustomers,
        totalOrders,
        avgOrderValue,
        growthRate
      },
      revenueData: monthlyData,
      salesData,
      categoryData,
      customerData: customerAnalytics,
      performanceMetrics: {
        customerSatisfaction,
        inventoryAccuracy,
        avgDeliveryTime,
        profitMargin
      }
    });

  } catch (error) {
    console.error('Error fetching analysis data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analysis data' },
      { status: 500 }
    );
  }
}

function getCategoryColor(category: string): string {
  const colors = {
    'Analgesics': '#10b981',
    'Antibiotics': '#3b82f6',
    'Antihistamines': '#8b5cf6',
    'Antacids': '#f59e0b',
    'Diabetes': '#ef4444',
    'Cardiovascular': '#06b6d4',
    'Supplements': '#84cc16',
    'Cough & Cold': '#f97316',
    'Uncategorized': '#6b7280'
  };
  return colors[category as keyof typeof colors] || '#6b7280';
}