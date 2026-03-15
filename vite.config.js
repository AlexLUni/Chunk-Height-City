import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1]; //имя репозитория из GitHub Actions
const isProjectPage = repositoryName && !repositoryName.endsWith('.github.io'); //для user pages base не нужен
const base = process.env.GITHUB_ACTIONS === 'true' && isProjectPage ? `/${repositoryName}/` : '/';

export default defineConfig({
  base, //локально root, на GitHub Pages путь репозитория
  plugins: [react()],
});
