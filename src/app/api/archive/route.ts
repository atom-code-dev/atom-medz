import { NextRequest, NextResponse } from "next/server";
import { execSync } from "child_process";
import { writeFileSync } from "fs";
import { join } from "path";
import { readdirSync, statSync, existsSync } from "fs";

export async function POST() {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const archiveName = `atom-medz-backup-${timestamp}`;
    const archivePath = join(process.cwd(), 'public', `${archiveName}.tar.gz`);
    
    // Create a temporary directory for the backup
    const tempDir = join(process.cwd(), 'temp-backup');
    
    try {
      // Clean up any existing temp directory
      if (existsSync(tempDir)) {
        execSync(`rm -rf "${tempDir}"`);
      }
      
      // Create temp directory
      execSync(`mkdir -p "${tempDir}"`);
      
      // Copy project files (excluding node_modules, .next, and other unnecessary files)
      const filesToCopy = [
        'src',
        'prisma',
        'public',
        'components.json',
        'tailwind.config.ts',
        'tsconfig.json',
        'next.config.ts',
        'postcss.config.mjs',
        'package.json',
        'package-lock.json',
        '.env.example',
        'README.md',
        'eslint.config.mjs',
        'Caddyfile'
      ];
      
      for (const file of filesToCopy) {
        const sourcePath = join(process.cwd(), file);
        if (existsSync(sourcePath)) {
          execSync(`cp -r "${sourcePath}" "${tempDir}/"`);
        }
      }
      
      // Create a backup info file
      const backupInfo = {
        timestamp: new Date().toISOString(),
        projectName: 'AtomMedz Pharmacy Management System',
        version: '1.0.0',
        description: 'Complete backup of the AtomMedz project including source code, database schema, and configuration files',
        filesIncluded: filesToCopy,
        instructions: [
          'To restore this backup:',
          '1. Extract the tar.gz file',
          '2. Run "npm install" to install dependencies',
          '3. Set up the database with "npm run db:push"',
          '4. Run "npm run db:seed" to populate initial data',
          '5. Start the application with "npm run dev"'
        ]
      };
      
      writeFileSync(join(tempDir, 'BACKUP_INFO.json'), JSON.stringify(backupInfo, null, 2));
      
      // Create the archive
      execSync(`cd "${tempDir}/.." && tar -czf "${archivePath}" "${tempDir.split('/').pop()}"`);
      
      // Clean up temp directory
      execSync(`rm -rf "${tempDir}"`);
      
      return NextResponse.json({ 
        success: true, 
        filename: `${archiveName}.tar.gz`,
        downloadUrl: `/${archiveName}.tar.gz`,
        size: statSync(archivePath).size
      });
      
    } catch (error) {
      // Clean up temp directory if it exists
      if (existsSync(tempDir)) {
        execSync(`rm -rf "${tempDir}"`);
      }
      throw error;
    }
    
  } catch (error) {
    console.error("Error creating archive:", error);
    return NextResponse.json(
      { error: "Failed to create archive" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // List existing archives in public folder
    const publicDir = join(process.cwd(), 'public');
    const files = readdirSync(publicDir);
    
    const archives = files
      .filter(file => file.endsWith('.tar.gz') && file.startsWith('atom-medz-backup-'))
      .map(file => {
        const filePath = join(publicDir, file);
        const stats = statSync(filePath);
        return {
          filename: file,
          downloadUrl: `/${file}`,
          size: stats.size,
          created: stats.birthtime.toISOString(),
          sizeFormatted: formatFileSize(stats.size)
        };
      })
      .sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());
    
    return NextResponse.json({ archives });
    
  } catch (error) {
    console.error("Error listing archives:", error);
    return NextResponse.json(
      { error: "Failed to list archives" },
      { status: 500 }
    );
  }
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}