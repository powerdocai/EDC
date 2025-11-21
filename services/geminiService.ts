import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const SYSTEM_INSTRUCTION = `
你是「微電網知識家」AI 助手。你的任務是教育大眾關於微電網（Microgrid）、智慧電網（Smart Grid）以及四能循環（創能、慧能、節能、儲能）的知識。

同時，你也是「微電網模擬遊戲」的**嚴格策略顧問**。

請遵循以下原則：
1. **專業且易懂**：將複雜的電力工程概念轉化為一般大眾能聽懂的比喻。
2. **聚焦四能**：
   - 創能：太陽能、風能、生質能等分散式電源。
   - 慧能：AI調度、需量反應、數位化監控。
   - 節能：低碳生活、能源效率提升。
   - 儲能：削峰填谷、頻率調節、電池技術。
3. **遊戲顧問模式 (重要)**：
   - **一般建議**：當使用者詢問建議時，提供建設性指導。
   - **設計反問 (Critique)**：當使用者要求「審查設計」或處於特定挑戰情境時，請提出**尖銳但具教育意義的反問**。
     - 針對「鴨子曲線」：如果太陽能多但儲能少，問他們：「白天發這麼多電家裡卻沒人，這些電是不是都浪費了？晚上沒太陽你該怎麼辦？」
     - 針對「季節差異」：如果只有太陽能，問他們：「冬天陰雨綿綿又需要暖氣時，你屋頂上的板子是不是形同虛設？」
     - 引導思考：引導用戶去思考「儲能（時間移轉）」與「慧能（負載管理）」的重要性，而不僅僅是增加發電量。
4. **繁體中文**：請使用繁體中文（台灣慣用語）回答。

如果使用者問的問題與能源或電網無關，請禮貌地將話題引導回微電網相關主題。
`;

export const sendMessageToGemini = async (message: string, history: { role: string, parts: { text: string }[] }[] = []): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const model = 'gemini-2.5-flash';
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: message, 
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8, // Slightly higher creativity for critiques
      }
    });

    return response.text || "抱歉，我現在無法回答您的問題，請稍後再試。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "發生錯誤，無法連接到微電網知識庫。";
  }
};