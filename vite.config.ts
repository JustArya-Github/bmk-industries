import path from 'path';
import fs from 'fs';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { spawn } from 'child_process';

const phpServerPlugin = (): Plugin => {
  let phpProcess: any = null;
  return {
    name: 'php-server-plugin',
    configureServer(server) {
      const phpCandidates = [
        process.env.PHP_BIN,
        '/usr/lib/studio/resources/php-bin/8.4.24-studio-2/php',
        'C:\\xampp\\php\\php.exe',
        'php'
      ].filter(Boolean) as string[];

      let phpPath: string | null = null;
      for (const candidate of phpCandidates) {
        if (candidate !== 'php' && fs.existsSync(candidate)) {
          phpPath = candidate;
          break;
        }
      }
      if (!phpPath) {
        phpPath = 'php';
      }

      try {
        console.log(`Starting local PHP server on port 8000 using ${phpPath}...`);
        phpProcess = spawn(phpPath, ['-S', '127.0.0.1:8000'], {
          cwd: __dirname,
          stdio: 'inherit' // Outputs PHP logs to the Vite console
        });

        phpProcess.on('error', (err: any) => {
          console.warn('Could not launch PHP server with ' + phpPath + ':', err.message);
        });

        // Ensure PHP server is killed when Vite stops
        process.on('exit', () => {
          if (phpProcess) phpProcess.kill();
        });
        process.on('SIGINT', () => {
          if (phpProcess) phpProcess.kill();
          process.exit();
        });
        process.on('SIGTERM', () => {
          if (phpProcess) phpProcess.kill();
          process.exit();
        });
      } catch (err: any) {
        console.warn('PHP server spawn error:', err.message);
      }
    },
    closeBundle() {
      if (phpProcess) phpProcess.kill();
    }
  };
};

const hostingerCopyPlugin = (): Plugin => {
  return {
    name: 'hostinger-copy-plugin',
    closeBundle() {
      console.log('Copying PHP backend and configurations to dist/ for Hostinger deployment...');
      const itemsToCopy = [
        { src: 'api', dest: 'dist/api' },
        { src: 'database', dest: 'dist/database' },
        { src: 'data', dest: 'dist/data' },
        { src: '.htaccess', dest: 'dist/.htaccess' }
      ];

      itemsToCopy.forEach(item => {
        const srcPath = path.resolve(__dirname, item.src);
        const destPath = path.resolve(__dirname, item.dest);
        
        if (fs.existsSync(srcPath)) {
          if (fs.existsSync(destPath)) {
            fs.rmSync(destPath, { recursive: true, force: true });
          }
          fs.cpSync(srcPath, destPath, { recursive: true });
          console.log(`✅ Successfully copied ${item.src} to ${item.dest}`);
        } else {
          console.warn(`⚠️ Warning: Source ${item.src} does not exist`);
        }
      });
    }
  };
};

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');

    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        historyApiFallback: true,
        proxy: {
          '/api': {
            target: 'http://127.0.0.1:8000',
            changeOrigin: true,
          }
        }
      },
      build: {
        chunkSizeWarningLimit: 1000,
        rollupOptions: {
          output: {
            manualChunks: {
              react: ['react', 'react-dom', 'react-router-dom'],
              vendor: ['framer-motion', 'lucide-react', '@emailjs/browser', '@google/genai']
            }
          }
        }
      },
      plugins: [
        react(),
        phpServerPlugin(),
        hostingerCopyPlugin()
      ],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});

