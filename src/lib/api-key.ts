export function getApiKey(): string {
  try {
    if (typeof (window as any).process !== 'undefined' && (window as any).process?.env?.API_KEY) {
      return (window as any).process.env.API_KEY;
    }
  } catch (e) {}

  try {
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
      return process.env.API_KEY;
    }
  } catch(e) {}

  return process.env.GEMINI_API_KEY as string;
}
