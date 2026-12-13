# 13. Activity Diagrams and System Workflows

## 13.1 Business registration and approval (UC-07, UC-08)

```mermaid
flowchart TD
  start([Owner registers account]) --> form[Owner submits business form]
  form --> val{Valid?}
  val -- No --> form
  val -- Yes --> pend[Status = pending]
  pend --> notify[Admin sees it in Approvals]
  notify --> review[Admin reviews submission]
  review --> dec{Decision}
  dec -- Approve --> appr[Status = approved - public]
  dec -- Reject with reason --> rej[Status = rejected]
  appr --> n1[Notify owner]
  rej --> n2[Notify owner with reason]
  n2 --> edit[Owner edits and resubmits]
  edit --> pend
  appr --> maybe{Policy violation later?}
  maybe -- Yes --> susp[Admin suspends - hidden]
  susp --> reinst{Resolved?}
  reinst -- Yes --> appr
  maybe -- No --> done([Remains public])
```

## 13.2 Business status state machine (BR-02)

```mermaid
stateDiagram-v2
  [*] --> pending: owner submits
  pending --> approved: admin approves
  pending --> rejected: admin rejects with reason
  rejected --> pending: owner edits and resubmits
  approved --> suspended: admin suspends with reason
  suspended --> approved: admin reinstates
```

## 13.3 Booking workflow (UC-12, 13, 14)

```mermaid
flowchart TD
  a([Student views bookable service]) --> login{Logged in?}
  login -- No --> l[Go to Login then return] --> b
  login -- Yes --> b[Choose preferred date and details]
  b --> v{BR-05 and duplicate check}
  v -- Fail --> err[Show error] --> b
  v -- Pass --> p[Create booking: pending]
  p --> n1[Notify owner]
  n1 --> own{Owner action}
  p --> stud{Student cancels?}
  stud -- Yes --> c[Status = cancelled] --> n3[Notify owner]
  own -- Accept --> ac[Status = accepted] --> n2[Notify student]
  own -- Decline --> de[Status = declined] --> n2
```

## 13.4 Booking state machine (BR-06)

```mermaid
stateDiagram-v2
  [*] --> pending: student submits
  pending --> accepted: owner accepts
  pending --> declined: owner declines
  pending --> cancelled: student cancels
  accepted --> [*]
  declined --> [*]
  cancelled --> [*]
```

## 13.5 Review and moderation workflow (UC-16, 17, 18)

```mermaid
flowchart TD
  s([Student opens business]) --> has{Already reviewed?}
  has -- No --> create[Submit rating and comment]
  has -- Yes --> edit[Edit existing review]
  create --> recalc[Recalculate average rating]
  edit --> recalc
  recalc --> shown[Review visible publicly]
  shown --> rep{Another student reports?}
  rep -- Yes --> open[Report: open]
  open --> adm[Admin reviews report]
  adm --> d{Decision}
  d -- Dismiss --> dis[Report dismissed - review stays]
  d -- Uphold --> hid[Review hidden - report upheld]
  hid --> recalc2[Recalculate average rating]
```

## 13.6 Review visibility state machine

```mermaid
stateDiagram-v2
  [*] --> visible: created
  visible --> hidden: admin uphold or hide
  hidden --> visible: admin restore
```

## 13.7 Report state machine

```mermaid
stateDiagram-v2
  [*] --> open: student reports
  open --> dismissed: admin dismisses
  open --> upheld: admin upholds (review hidden)
```

## 13.8 Discovery workflow (UC-05, 06)

```mermaid
flowchart LR
  land[Landing page] --> cat[Pick category] --> mk[Marketplace results]
  land --> q[Type keyword] --> mk
  mk --> filter[Refine: category, sort, page] --> mk
  mk --> card[Open business card] --> prof[Business profile]
  prof --> lst[Open listing detail]
  lst --> book{Bookable service?}
  book -- Yes --> bk[Request booking - login required]
  book -- No --> contact[Use contact info]
```

## 13.9 Authentication workflow (UC-01, 02, 03)

```mermaid
flowchart TD
  a([Visitor]) --> b{Has account?}
  b -- No --> r[Register choosing Student or Owner] --> sess
  b -- Yes --> l[Login] --> c{Credentials valid?}
  c -- No --> e[Generic error] --> l
  c -- Yes --> d{Account active?}
  d -- No --> x[Account deactivated message] --> l
  d -- Yes --> sess[Session started]
  sess --> role{Role}
  role -- Student --> m[Marketplace]
  role -- Owner --> o[Owner Dashboard]
  role -- Admin --> ad[Admin Dashboard]
```
