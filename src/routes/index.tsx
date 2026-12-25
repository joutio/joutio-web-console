import { Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"

import { AdminGate } from "@/features/auth"
import {
  CallbackPage,
  LoginPage,
  SilentCallbackPage,
} from "@/features/auth/pages"
import { MediaPage } from "@/features/media/pages"
import { ContentNoticesPage, TopicsAdminPage } from "@/features/content-moderation/pages"
import { QuestionDetailPage, QuestionsPage } from "@/features/questions/pages"
import {
  PlayersPage,
  UserModerationDetailPage,
} from "@/features/user-moderation/pages"
import { AppShell } from "@/features/shell"
import { FullScreenLoader } from "@/shared/components/FullScreenLoader"

export function AppRoutes() {
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/callback" element={<CallbackPage />} />
        <Route path="/silent-callback" element={<SilentCallbackPage />} />

        <Route element={<AdminGate />}>
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/questions" replace />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="questions" element={<QuestionsPage />} />
            <Route path="questions/:questionId" element={<QuestionDetailPage />} />
            <Route path="topics" element={<TopicsAdminPage />} />
            <Route path="content-notices" element={<ContentNoticesPage />} />
            <Route path="user-reports" element={<PlayersPage />} />
            <Route
              path="user-reports/:userId"
              element={<UserModerationDetailPage />}
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
