# shellcheck shell=bash
# Sourced by exp3/prove-catalog.sh when CATALOG_SIZE is set. distractor <name> runs one catalog
# entry that no task of the sequence needs, with inputs that fit the repository after the ten
# tasks: a file with exactly one `<div className="mx-auto max-w-5xl p-8">` for breadcrumb-route,
# a slug no task creates for tabs-page, an author field that always has a value for author-badge
# and detail-action-link, and a hook that exists with arguments it accepts for hook-test.
distractor() {
  case $1 in
    author-column) execute default:author-column --key=website --title=Website ;;
    redirect-route) execute default:redirect-route --slug=writers --to=/authors ;;
    overview-card) execute default:overview-card --plural=help --title=Help --icon=CircleHelp "--description=Questions and support." ;;
    author-filter) execute default:author-filter --countries=Argentina,Colombia ;;
    sidebar-footer-text) execute default:sidebar-footer-text "--text=Internal admin" ;;
    mock-endpoint) execute default:mock-endpoint --name=reviews ;;
    ui-component) execute default:ui-component --name=callout ;;
    not-found-page) execute default:not-found-page ;;
    dashboard-section) execute default:dashboard-section "--title=Getting started" "--caption=Pick an entity above to begin." ;;
    author-badge) execute default:author-badge --key=email ;;
    query-hook) execute default:query-hook --name=AuthorById --method=get ;;
    sidebar-link-external) execute default:sidebar-link-external --label=Docs --url=https://example.com/docs ;;
    e2e-spec) execute default:e2e-spec --route=/authors --heading=Authors ;;
    zustand-store) execute default:zustand-store --name=sidebar-panel ;;
    typed-env-config) execute default:typed-env-config --name=SUPPORT_EMAIL --value=support@example.com ;;
    form-dialog) execute default:form-dialog --name=invite-member "--title=Invite member" ;;
    empty-state) execute default:empty-state ;;
    confirm-dialog) execute default:confirm-dialog ;;
    page-size-select) execute default:page-size-select ;;
    entity-feature) execute default:entity-feature --singular=book --plural=books --title=Books ;;
    hook-test) execute default:hook-test --feature=authors --hook=useAuthorsList "--args={}" ;;
    breadcrumb-route) execute default:breadcrumb-route --file=src/features/authors/presentation/author-create-page.tsx "--label=New author" ;;
    tabs-page) execute default:tabs-page --slug=settings --title=Settings --tabs=General,Billing ;;
    sidebar-icon) execute default:sidebar-icon --to=/authors --icon=UserRound ;;
    detail-action-link) execute default:detail-action-link --key=authorId --url=https://example.com/authors/ "--label=Public profile" ;;
    api-client-method) execute default:api-client-method --feature=authors --name=stats --path=/authors/stats "--response={ total: number }" ;;
    theme-toggle) execute default:theme-toggle ;;
    date-format-util) execute default:date-format-util --locale=en-US ;;
    *) echo "no inputs for $1 in harness/exp5/distractors.sh" >&2; return 1 ;;
  esac
}
