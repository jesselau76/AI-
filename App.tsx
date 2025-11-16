
import React, { useState, useRef, useCallback } from 'react';
import * as htmlToImage from 'html-to-image';
import { ChartData } from './types';
import { generateMandalaChart } from './services/geminiService';
import MandalaChart from './components/MandalaChart';
import GoalInput from './components/GoalInput';
import { DownloadIcon, CodeIcon } from './components/Icons';

const App: React.FC = () => {
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (goal: string) => {
    if (!goal.trim()) {
      setError("请输入您的核心目标。");
      return;
    }
    setIsLoading(true);
    setError(null);
    setChartData(null);

    try {
      const data = await generateMandalaChart(goal);
      setChartData(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "生成目标九宫格时出错，请稍后重试。");
    } finally {
      setIsLoading(false);
    }
  };

  const getStyledHtmlContent = useCallback(() => {
    if (!chartRef.current) return '';
    
    const chartHtml = chartRef.current.innerHTML;
    return `
      <!DOCTYPE html>
      <html lang="zh-CN">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>九宫格目标</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          body { background-color: #1a202c; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 2rem; }
        </style>
      </head>
      <body>
        ${chartHtml}
      </body>
      </html>
    `;
  }, []);

  const handleExportHtml = useCallback(() => {
    const htmlContent = getStyledHtmlContent();
    if (!htmlContent) return;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mandala-chart.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [getStyledHtmlContent]);
  
  const handleDownloadJpg = useCallback(() => {
    if (!chartRef.current) {
      return;
    }
    
    htmlToImage.toJpeg(chartRef.current, { 
      quality: 0.95,
      backgroundColor: '#1a202c',
      pixelRatio: 2,
     })
      .then((dataUrl: string) => {
        const link = document.createElement('a');
        link.download = 'mandala-chart.jpg';
        link.href = dataUrl;
        link.click();
      })
      .catch((err: any) => {
        console.error('oops, something went wrong!', err);
        setError("导出图片失败，请稍后重试。");
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center p-4 sm:p-8">
      <div className="w-full max-w-5xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-yellow-400">
            AI 九宫格目标生成器
          </h1>
          <p className="mt-4 text-lg text-gray-500">
            参考大谷翔平的曼陀罗思考法，将您的目标分解为可执行的步骤。
          </p>
          <p className="mt-2 text-sm text-gray-600">
            灵感来源: <a href="https://x.com/jesselaunz" target="_blank" rel="noopener noreferrer" className="underline hover:text-teal-400 transition-colors">@jesselaunz</a>
          </p>
        </header>

        <main>
          <GoalInput onGenerate={handleGenerate} isLoading={isLoading} />
          
          {error && <div className="mt-6 text-center text-red-400 bg-red-900/30 p-4 rounded-lg">{error}</div>}

          {isLoading && (
             <div className="flex flex-col items-center justify-center mt-10 text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-400"></div>
                <p className="mt-4 text-lg text-gray-500">AI 正在为您规划蓝图，请稍候...</p>
             </div>
          )}

          {chartData && (
            <div className="mt-10 animate-fade-in">
              <div ref={chartRef}>
                <MandalaChart data={chartData} />
              </div>
              <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
                 <button onClick={handleDownloadJpg} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105">
                    <DownloadIcon />
                    下载为 JPG
                 </button>
                 <button onClick={handleExportHtml} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105">
                    <CodeIcon />
                    导出 HTML
                 </button>
              </div>
            </div>
          )}
        </main>
        
        <footer className="text-center text-gray-600 mt-12 py-4">
          <p>&copy; {new Date().getFullYear()} Mandala Goal Planner. Inspired by Shohei Ohtani.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;