import { API_BASE_URL } from "../../playwright.config";

/**
 * E2E テストの前に、バックエンドが起動しているかを確かめる。
 * 起動していないと全テストが分かりにくい理由で失敗するため、ここで止めて原因を伝える。
 */
const globalSetup = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/content`);
    if (!response.ok) {
      throw new Error(`status ${response.status}`);
    }
  } catch (error) {
    throw new Error(
      `バックエンド（${API_BASE_URL}）に接続できません。recruit-frontend を起動してから E2E テストを実行してください。（${String(error)}）`,
    );
  }
};

export default globalSetup;
