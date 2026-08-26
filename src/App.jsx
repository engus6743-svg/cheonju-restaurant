import React, { useState, useEffect } from 'react';
import { MapPin, Phone, ChefHat, AlertCircle, Loader, Search, Filter, X } from 'lucide-react';

export default function App() {
  const [restaurantsData, setRestaurantsData] = useState([]);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('anthropic_api_key') || '');
  const [showApiInput, setShowApiInput] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('ai');

  // 필터 상태
  const [filters, setFilters] = useState({
    gu: '',
    category: '',
    maxPrice: 30000,
  });

  // 데이터 로드
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/restaurants.json');
        const data = await response.json();
        setRestaurantsData(data);
      } catch (err) {
        console.error('Failed to load restaurants data:', err);
        setError('데이터 로드 실패. 페이지를 새로고침해주세요.');
      }
    }
    loadData();
  }, []);

  const gus = ['상당구', '서원구', '흥덕구', '청원구'];
  const categories = ['한식', '중식', '일식', '아���안', '이탈리안', '카페', '분식', '기타'];

  // API 키 저장
  const saveApiKey = () => {
    if (apiKey) {
      localStorage.setItem('anthropic_api_key', apiKey);
      setShowApiInput(false);
    }
  };

  // 필터 기반 검색
  const handleFilterSearch = () => {
    const filtered = restaurantsData.filter(r => {
      if (filters.gu && r.gu !== filters.gu) return false;
      if (filters.category && r.category !== filters.category) return false;
      const minPrice = Math.min(...r.menus.map(m => m.price));
      if (minPrice > filters.maxPrice) return false;
      return true;
    });

    setRecommendations(filtered.slice(0, 10));
    setActiveTab('results');
  };

  // AI 기반 추천
  const handleAIRecommendation = async () => {
    if (!userQuery.trim()) {
      setError('질문을 입력해주세요');
      return;
    }

    if (!apiKey) {
      setShowApiInput(true);
      setError('Claude API 키가 필요합니다');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const restaurantsSummary = restaurantsData.slice(0, 100).map(r => 
        `${r.name} (${r.category}, ${r.gu}) - ${r.menus.map(m => `${m.name}:${m.price}원`).join(', ')}`
      ).join('\n');

      const prompt = `당신은 청주 착한가격업소 추천 전문가입니다.

사용자 질문: "${userQuery}"

다음은 청주 착한가격업소 중 일부입니다:
${restaurantsSummary}

전체 데이터베이스에는 ${restaurantsData.length}개의 업소가 있습니다.

사용자의 질문에 가장 맞는 업소를 3-5개 추천해주세요.
각 업소에 대해 다음 정보를 포함해서 답변해주세요:
- 업소명
- 주소
- 전화번호
- 대표메뉴 (가격)
- 추천이유

읽기 좋은 형식으로 답변해주세요.`;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'claude-opus-4-1-20250805',
          max_tokens: 1500,
          messages: [
            { role: 'user', content: prompt }
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'API 요청 실패');
      }

      const data = await response.json();
      const aiResponse = data.content[0].text;

      // 추천된 음식점 찾기
      const mentionedRestaurants = restaurantsData.filter(r => 
        aiResponse.includes(r.name)
      );

      setRecommendations({
        type: 'ai',
        text: aiResponse,
        restaurants: mentionedRestaurants
      });
      setActiveTab('results');

    } catch (err) {
      setError(`오류: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
      
      {/* 헤더 */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            <ChefHat className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-bold mb-2">🍽️ 청주 착한가격 맛집</h1>
          <p className="text-orange-100">AI가 추천하는 당신에게 딱 맞는 음식점</p>
          <p className="text-xs text-orange-100 mt-2">💾 {restaurantsData.length}개 업소 데이터 포함</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 md:p-8">
        
        {/* API 키 설정 */}
        <div className="mb-6">
          <button
            onClick={() => setShowApiInput(!showApiInput)}
            className="text-sm text-gray-600 hover:text-gray-800 underline"
          >
            {apiKey ? '✅ API 키 설정됨' : '🔧 API 키 설정'}
          </button>
        </div>

        {showApiInput && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex gap-2 items-start mb-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-900 mb-2">Claude API 키</p>
                <p className="text-xs text-blue-800 mb-3">
                  AI 기반 추천을 사용하려면 <a 
                    href="https://console.anthropic.com/account/keys" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline font-semibold hover:text-blue-700"
                  >여기</a>에서 API 키를 발급받으세요 (무료 크레딧 포함)
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder="sk-ant-..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <button
                    onClick={saveApiKey}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                  >
                    저장
                  </button>
                </div>
              </div>
              <button
                onClick={() => setShowApiInput(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* 에러 표시 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* 탭 */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-3 font-medium border-b-2 transition-all ${
              activeTab === 'ai'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            💬 AI 추천
          </button>
          <button
            onClick={() => setActiveTab('filter')}
            className={`px-4 py-3 font-medium border-b-2 transition-all ${
              activeTab === 'filter'
                ? 'border-orange-500 text-orange-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            <Filter className="w-4 h-4 inline mr-2" />
            필터 검색
          </button>
        </div>

        {/* AI 추천 탭 */}
        {activeTab === 'ai' && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              💬 당신의 상황을 말씀해주세요
            </label>
            <textarea
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder="예시: 사직동에서 아이들이랑 2만원 이하로 먹을 만한 곳? / 혼밥하기 좋은 중식당 / 회식하기 좋은 한식당"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm resize-none"
              rows="3"
            />
            <div className="mt-3 text-xs text-gray-500">
              💡 구체적일수록 더 정확한 추천을 받을 수 있습니다
            </div>
            <button
              onClick={handleAIRecommendation}
              disabled={loading}
              className="mt-4 w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  AI가 추천 중...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  🤖 AI로 추천받기
                </>
              )}
            </button>
          </div>
        )}

        {/* 필터 검색 탭 */}
        {activeTab === 'filter' && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">구</label>
                <select
                  value={filters.gu}
                  onChange={(e) => setFilters({ ...filters, gu: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">전체 구</option>
                  {gus.map(gu => <option key={gu} value={gu}>{gu}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">음식 종류</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">전체</option>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  최대 가격: <span className="text-orange-600 font-bold">{filters.maxPrice.toLocaleString()}원</span>
                </label>
                <input
                  type="range"
                  min="5000"
                  max="50000"
                  step="1000"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: parseInt(e.target.value) })}
                  className="w-full accent-orange-500"
                />
              </div>
            </div>
            <button
              onClick={handleFilterSearch}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              검색
            </button>
          </div>
        )}

        {/* 결과 탭 */}
        {activeTab === 'results' && (
          <div>
            {Array.isArray(recommendations) && recommendations.length > 0 ? (
              <>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">✨ 추천 업소 ({recommendations.length}개)</h2>
                <div className="space-y-4">
                  {recommendations.map((restaurant, idx) => (
                    <div key={restaurant.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-orange-500">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="text-sm text-gray-500 font-medium mb-1">추천 #{idx + 1}</div>
                          <h3 className="text-xl font-bold text-gray-800">{restaurant.name}</h3>
                        </div>
                        <div className="flex gap-2">
                          <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">
                            {restaurant.category}
                          </span>
                          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">
                            {restaurant.gu}
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600 mb-4">
                        <div className="flex gap-2 items-start">
                          <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5 text-gray-400" />
                          <span>{restaurant.address}</span>
                        </div>
                        {restaurant.phone && (
                          <div className="flex gap-2 items-center">
                            <Phone className="w-4 h-4 flex-shrink-0 text-gray-400" />
                            <a href={`tel:${restaurant.phone}`} className="hover:underline text-blue-600">
                              {restaurant.phone}
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-xs font-semibold text-gray-600 mb-2">💰 대표메뉴</p>
                        <div className="space-y-1">
                          {restaurant.menus.map((menu, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="text-gray-700">{menu.name}</span>
                              <span className="font-semibold text-orange-600">{menu.price.toLocaleString()}원</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center text-gray-500 py-12 bg-white rounded-lg">
                <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg">검색 결과가 없습니다</p>
              </div>
            )}
          </div>
        )}

        {/* AI 응답 텍스트 표시 */}
        {activeTab === 'results' && recommendations.type === 'ai' && (
          <div className="mt-8 bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
            <h3 className="text-lg font-bold text-gray-800 mb-4">🤖 AI의 추천 설명</h3>
            <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
              {recommendations.text}
            </div>
          </div>
        )}
      </div>

      {/* 푸터 */}
      <div className="bg-gray-100 border-t border-gray-200 mt-12 py-8 px-4">
        <div className="max-w-4xl mx-auto text-center text-sm text-gray-600">
          <p className="mb-2">🌟 청주시 착한가격업소 추천 서비스</p>
          <p>📊 {restaurantsData.length}개의 업소 데이터 포함 | AI 기반 개인맞춤형 추천</p>
        </div>
      </div>
    </div>
  );
}