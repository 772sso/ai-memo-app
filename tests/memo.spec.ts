import { test, expect } from '@playwright/test'

test.describe('메모 앱 주요 기능', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('메인 페이지 로드 및 헤더 확인', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /메모 앱/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /새 메모/ })).toBeVisible()
  })

  test('메모 생성 - 새 메모 작성 및 저장', async ({ page }) => {
    const testTitle = `테스트 메모 ${Date.now()}`
    const testContent = 'E2E 테스트로 작성한 메모 내용입니다.'

    // 새 메모 버튼 클릭
    await page.getByRole('button', { name: /새 메모/ }).click()

    // 폼 모달 표시 확인
    await expect(page.getByRole('heading', { name: /새 메모 작성/ })).toBeVisible()

    // 제목, 내용 입력
    await page.getByPlaceholder('메모 제목을 입력하세요').fill(testTitle)
    await page.getByPlaceholder('메모 내용을 입력하세요').fill(testContent)

    // 저장 버튼 클릭
    await page.getByRole('button', { name: /저장하기/ }).click()

    // 모달 닫힘 및 메모 목록에 표시 확인
    await expect(page.getByRole('heading', { name: /새 메모 작성/ })).not.toBeVisible()
    await expect(page.getByText(testTitle)).toBeVisible()
    await expect(page.getByText(testContent)).toBeVisible()
  })

  test('메모 편집 - 기존 메모 수정', async ({ page }) => {
    // 먼저 메모 생성
    const originalTitle = `편집테스트 ${Date.now()}`
    const originalContent = '원본 내용'

    await page.getByRole('button', { name: /새 메모/ }).click()
    await page.getByPlaceholder('메모 제목을 입력하세요').fill(originalTitle)
    await page.getByPlaceholder('메모 내용을 입력하세요').fill(originalContent)
    await page.getByRole('button', { name: /저장하기/ }).click()

    await expect(page.getByText(originalTitle)).toBeVisible()

    // 편집 버튼 클릭 (첫 번째 메모의 편집 버튼)
    const editButton = page.locator('button[title="편집"]').first()
    await editButton.click()

    // 편집 모달 확인
    await expect(page.getByRole('heading', { name: /메모 편집/ })).toBeVisible()

    // 내용 수정
    const updatedTitle = `${originalTitle} - 수정됨`
    const updatedContent = '수정된 내용입니다.'
    await page.getByPlaceholder('메모 제목을 입력하세요').fill(updatedTitle)
    await page.getByPlaceholder('메모 내용을 입력하세요').fill(updatedContent)

    // 수정하기 버튼 클릭
    await page.getByRole('button', { name: /수정하기/ }).click()

    // 수정된 내용 표시 확인
    await expect(page.getByText(updatedTitle)).toBeVisible()
    await expect(page.getByText(updatedContent)).toBeVisible()
  })

  test('메모 삭제 - 삭제 확인 다이얼로그 후 삭제', async ({ page }) => {
    // 메모 생성
    const deleteTestTitle = `삭제테스트 ${Date.now()}`
    await page.getByRole('button', { name: /새 메모/ }).click()
    await page.getByPlaceholder('메모 제목을 입력하세요').fill(deleteTestTitle)
    await page.getByPlaceholder('메모 내용을 입력하세요').fill('삭제될 메모')
    await page.getByRole('button', { name: /저장하기/ }).click()

    await expect(page.getByText(deleteTestTitle)).toBeVisible()

    // 삭제 버튼 클릭 (다이얼로그 대기)
    const deleteButton = page.locator('button[title="삭제"]').first()
    page.once('dialog', async dialog => {
      expect(dialog.message()).toContain('삭제')
      await dialog.accept()
    })
    await deleteButton.click()

    // 메모가 목록에서 사라짐 확인
    await expect(page.getByText(deleteTestTitle)).not.toBeVisible()
  })

  test('메모 검색 - 검색어 입력 시 필터링', async ({ page }) => {
    // 고유한 검색어로 메모 생성
    const searchKeyword = `검색테스트${Date.now()}`
    await page.getByRole('button', { name: /새 메모/ }).click()
    await page.getByPlaceholder('메모 제목을 입력하세요').fill(searchKeyword)
    await page.getByPlaceholder('메모 내용을 입력하세요').fill('검색 테스트 내용')
    await page.getByRole('button', { name: /저장하기/ }).click()

    await expect(page.getByText(searchKeyword)).toBeVisible()

    // 검색 입력
    await page.getByPlaceholder('메모 검색...').fill(searchKeyword)

    // 검색 결과에 해당 메모 표시
    await expect(page.getByText(searchKeyword)).toBeVisible()

    // 존재하지 않는 검색어 입력
    await page.getByPlaceholder('메모 검색...').fill('xyznonexistent12345')
    await expect(page.getByText('검색 결과가 없습니다')).toBeVisible()
  })

  test('카테고리 필터 - 카테고리 선택 시 필터링', async ({ page }) => {
    // 메모 생성 (업무 카테고리)
    const workMemoTitle = `업무메모 ${Date.now()}`
    await page.getByRole('button', { name: /새 메모/ }).click()
    await page.getByPlaceholder('메모 제목을 입력하세요').fill(workMemoTitle)
    await page.getByPlaceholder('메모 내용을 입력하세요').fill('업무 관련 메모')
    await page.getByLabel('카테고리').selectOption('work')
    await page.getByRole('button', { name: /저장하기/ }).click()

    await expect(page.getByText(workMemoTitle)).toBeVisible()

    // 카테고리 필터 선택 (메인 페이지의 select)
    await page.locator('select').selectOption('work')

    // 해당 메모가 표시되는지 확인
    await expect(page.getByText(workMemoTitle)).toBeVisible()
  })

  test('폼 취소 - 모달 닫기', async ({ page }) => {
    await page.getByRole('button', { name: /새 메모/ }).click()
    await expect(page.getByRole('heading', { name: /새 메모 작성/ })).toBeVisible()

    // 취소 버튼 클릭
    await page.getByRole('button', { name: /취소/ }).click()
    await expect(page.getByRole('heading', { name: /새 메모 작성/ })).not.toBeVisible()
  })
})
