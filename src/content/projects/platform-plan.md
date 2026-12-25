---
title: My platform, planned in five diagrams
org: Tidan Games LLC
role: Planned work
dates: Not finished yet
section: planned
order: 1
summary: How Rapheal Robinson plans to run his game servers with GitOps, Kubernetes, Terraform, Ansible, Argo CD and Helm, with pros and cons.
tech: [Kubernetes, k3s, Argo CD, Helm, Terraform, Ansible, GitHub Actions, PostgreSQL]
---

This is where I'm taking the platform behind my games. Parts of it run today, and the rest is
planned. In the diagrams, a dashed orange box is not live yet.

## GitOps

Git holds what should run. A change goes into Git, not straight into the cluster.

<figure>
<img src="/media/plan/gitops.svg" alt="The delivery path from a push to Git, through GitHub Actions and Argo CD, to the Kubernetes cluster. Reverting a commit rolls it back." width="485" height="529" loading="lazy" decoding="async" style="max-width:100%;height:auto;padding:16px" />
<figcaption>How a change reaches the cluster</figcaption>
</figure>

**Status:** Running today. The next step is separate repositories for test and production.

### Pros

- Every change has an author, a date and a reason.
- A rollback is one reverted commit.
- CI never applies anything to the cluster itself.

### Cons

- A wrong commit deploys as fast as a right one.
- Secrets can't live in Git, so they need their own home.
- If GitHub or the runners are down, nothing new ships.

### Considerations

- Production can have stricter rules than test for who may push.
- Checks should pass before a commit counts as a deploy.

## The Kubernetes system

One k3s cluster runs the games, websites, databases and monitoring.

<figure>
<img src="/media/plan/kubernetes.svg" alt="The k3s cluster on one server: web traffic comes in through HAProxy and players connect to the games directly. Applications use PostgreSQL, Redis and OpenBao, and Prometheus, Grafana and Loki watch them. Continuous PostgreSQL backups and a second server are planned." width="640" height="632" loading="lazy" decoding="async" style="max-width:100%;height:auto;padding:16px" />
<figcaption>What runs on the server</figcaption>
</figure>

**Status:** Running today. Continuous PostgreSQL backups to object storage and a second server are planned.

### Pros

- Apps are deployed, watched and restarted the same way.
- One server keeps the cost low.
- The same setup works on one server or many.

### Cons

- One server is one point of failure.
- The games and the tools share its memory and processor.
- Kubernetes is a lot to learn and to keep up to date.

### Considerations

- Continuous backups come before a second server, and a backup only counts after a test restore.
- A second server helps only if the data can move to it.

## Terraform and Ansible

Terraform orders the server. Ansible sets it up.

<figure>
<img src="/media/plan/terraform-ansible.svg" alt="A planned path: a server is added to a list, Terraform checks the plan, price and spending cap and orders it, Ansible installs k3s and Argo CD, and Argo CD installs the rest." width="457" height="600" loading="lazy" decoding="async" style="max-width:100%;height:auto;padding:16px" />
<figcaption>From an empty list to a running cluster</figcaption>
</figure>

**Status:** Planned as one path. The Ansible playbook and the Terraform workflow are written, and Terraform hasn't ordered a server yet.

### Pros

- A lost server can be rebuilt from code.
- The price is known before anything is ordered.
- Each tool has one job, so either can be replaced.

### Cons

- A mistake can cost real money or remove a server.
- Terraform's state has to be kept safe.
- It's two tools to learn for one server.

### Considerations

- A spending cap comes before the first order.
- Nothing should be deleted without a person asking for it.
- For a single server, a written checklist may be enough.

## Argo CD and Kubernetes

Argo CD compares the cluster with Git and fixes the difference.

<figure>
<img src="/media/plan/argo-cd.svg" alt="A root application reads a folder in Git with one file per app. Argo CD compares each app with the cluster and changes the cluster until it matches Git." width="484" height="617" loading="lazy" decoding="async" style="max-width:100%;height:auto;padding:16px" />
<figcaption>How Argo CD keeps the cluster in line</figcaption>
</figure>

**Status:** Running today. A separate Argo CD for the test cluster is planned.

### Pros

- With automatic sync on, changes made by hand are put back.
- One screen shows what is healthy and what isn't.
- A new app is one new file.

### Cons

- It also undoes a quick fix made in an emergency.
- Removing a file can remove a running app.
- It is one more system to run and update.

### Considerations

- Test and production should each have their own Argo CD.
- Databases need extra care, because their data isn't in Git.

## Helm charts

One chart per project, and only the differences per cluster.

<figure>
<img src="/media/plan/helm-charts.svg" alt="A planned layout: charts and cluster values live in one repository. The test and production repositories pin an exact commit of it, and each has its own Argo CD." width="516" height="469" loading="lazy" decoding="async" style="max-width:100%;height:auto;padding:16px" />
<figcaption>How one chart serves test and production</figcaption>
</figure>

**Status:** Most apps already run from Helm charts. This shared layout is planned, and its first chart is written.

### Pros

- Test and production run the same chart.
- A release is one commit, so it can be repeated or reverted.
- A change to a chart deploys nothing by itself.

### Cons

- Three repositories to follow instead of one.
- Templates are harder to read than plain files.
- Moving the pinned commit is an extra step.

### Considerations

- Is the split worth it for a small project?
- Values should be checked, so a wrong one stops the deploy.
