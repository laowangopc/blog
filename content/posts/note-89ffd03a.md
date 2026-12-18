---
title: "实例概述"
slug: "note-89ffd03a"
date: "2020-03-04T05:42:22.527Z"
updated: "2026-12-18T02:32:44.571Z"
categories: ["云服务器 ECS"]
tags: []
---
## 实例规格

根据**业务场景**，ECS实例可以分为多个**规格族**，同一个规格族里，根据vCPU和内存的配置，可以分为多种不同的规格。某些软件或应用对实例规格的配置有要求，例如，运行Windows Server镜像要求实例规格不能低于512MiB内存。其中，一个vCPU表示一个线程，一个物理CPU上可以运行多个线程。

## 系统存储

镜像主要用于初始化系统盘，决定ECS实例的操作系统和初始软件配置。但系统盘一般容量较小，如果您需要更多的存储选型或者空间，可以增加数据盘。

## 网络类型

ECS实例区分网络类型，支持经典网络和专有网络VPC，推荐使用VPC。实例在相同的网络中，可以使用私网IP地址通过内网通信。如果实例需要与公网通信，可以获取公网IP地址与互联网上的设备通信。

# 实例生命周期介绍

## 实例状态

在一个生命周期中，实例有其固有的几个状态，如下表所示。

| 控制台状态 | API 状态 | 状态属性 | 状态解释                                                     | 控制台上可见 |
| :--------- | :------- | :------- | :----------------------------------------------------------- | :----------- |
| 准备中     | Pending  | 中间状态 | 实例创建后，在进入**运行中**之前的状态。如果长时间处于该状态，说明出现异常。 | 否           |
| 启动中     | Starting | 中间状态 | 在控制台上或通过API接口执行重启、启动等操作后，实例进入**运行中**之前的状态。如果长时间处于该状态，说明出现异常。 | 是           |
| 运行中     | Running  | 稳定状态 | 实例正常运行状态。**说明** 当且仅当ECS实例处于**运行中**状态时，才能对外提供业务访问。 | 是           |
| 即将过期   | Running  | 稳定状态 | 包年包月实例过期前15天即进入**即将过期**状态。               | 是           |
| 停止中     | Stopping | 中间状态 | 在控制台上或通过API接口执行停止操作后，实例进入**已停止**之前的状态。如果长时间处于该状态，说明出现异常。 | 是           |
| 已停止     | Stopped  | 稳定状态 | 实例已经创建完成等待启动，或者实例被正常停止，实例都会处于**已停止**状态。 | 是           |
| 已过期     | Stopped  | 稳定状态 | 包年包月实例到期，或者按量付费实例因账号欠费而停机，都会使实例进入**已过期**状态。 | 是           |
| 过期回收中 | Stopped  | 稳定状态 | VPC类型的包年包月实例在到期后15天内，实例维持一段时间的**已过期**状态后，随时会从**已过期**进入**过期回收中**。进入**过期回收中**之前，您可以续费实例。续费成功，则所有资源保留，不受影响。进入**过期回收中**状态后，实例计算资源（vCPU + 内存）不再保留，本地盘数据不再保留，云盘和分配的公网IP地址会保留。 | 是           |
| 欠费回收中 | Stopped  | 稳定状态 | VPC类型的按量付费实例在欠费停机后15天内，实例维持一段时间的**已过期**状态后，随时会从**已过期**进入**欠费回收中**。进入**欠费回收中**之前，您可以充值账号并重开机。如果重开机成功，所有资源保留，不受影响。进入**欠费回收中**状态后，实例计算资源（vCPU + 内存）不再保留，本地盘数据不再保留，云盘和分配的公网IP地址会保留。 | 是           |
| 已锁定     | Stopped  | 稳定状态 | 因为账户欠费或者安全原因，实例会被锁定。您可以提交工单申请解锁。 | 是           |
| 等待释放   | Stopped  | 稳定状态 | 申请退款提早释放包年包月实例时出现的状态。                   | 是           |

## API状态的转换流程

您可以调用[DescribeInstanceStatus](https://help.aliyun.com/document_detail/25505.html#DescribeInstanceStatus)或者[DescribeInstances](https://help.aliyun.com/document_detail/25506.html#DescribeInstances)查看实例状态。具体的API状态转换如下图所示。

[![img](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/7882959751/p5105.png)](https://static-aliyun-doc.oss-cn-hangzhou.aliyuncs.com/assets/img/zh-CN/7882959751/p5105.png)

## 备案须知

待备案的ECS实例需要满足购买要求，且每台实例可申请的备案服务号数量有限，详细信息请参见[备案服务器（接入信息）准备与检查](https://help.aliyun.com/document_detail/36891.html#concept-m5j-vrl-zdb)。

备案流程请参见[ICP备案快速入门](https://help.aliyun.com/document_detail/61819.html#concept-lf1-crl-zdb)。

## 资源升级

- 除带本地存储的实例外，云服务器ECS支持在线变更CPU、内存和带宽升级，升级实例生效之后支持降级。
- 云服务器ECS支持最多挂载16块数据盘，升级数据盘生效后不支持再次降级。
- 云服务器ECS带宽单位为Mbps，带宽速率范围为0−200Mbps。

<!--more-->

-------------

# 实例规格族:

根据业务场景和使用场景，ECS实例可以分为多种实例规格族。根据CPU、内存等配置，一种实例规格族又分为多种实例规格。

企业场景对业务稳定性的要求高。根据是否适合企业场景，实例规格族可分为企业级实例规格族和共享型实例规格族。在企业级实例中，每一个vCPU都对应一个Intel ® Xeon ® 处理器核心的超线程，具有性能稳定且资源独享的特点。

根据系统架构以及使用场景，ECS实例规格族可以分为：

- 企业级x86计算规格族群

  - 主售（推荐类型）

    - [通用型实例规格族g6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#g6)
    - [通用型实例规格族g5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#g5)
    - [存储增强型实例规格族g5se](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#g5se)
    - [网络增强型实例规格族g5ne](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#g5ne)
    - [密集计算型实例规格族ic5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ic5)
    - [计算型实例规格族c6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#c6)
    - [计算型实例规格族c5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#c5)
    - [内存型实例规格族r6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#r6)
    - [内存型实例规格族r5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#r5)
    - [大数据存储密集型实例规格族d2s](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#d2s)
    - [大数据网络增强型实例规格族d1ne](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#d1ne)
    - [本地SSD型实例规格族i2](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#i2)
    - [本地SSD型实例规格族i2g](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#i2g)
    - [高主频计算型实例规格族hfc6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#hfc6)
    - [高主频通用型实例规格族hfg6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#hfg6)
    - [高主频内存型实例规格族hfr6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#hfr6)

    

- 企业级异构计算规格族群

  - 主售（推荐类型）

    - [轻量级GPU计算型实例规格族vgn6i](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#vgn6i)
    - [GPU计算型实例规格族gn6i](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#gn6i)
    - [GPU计算型实例规格族gn6e](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#gn6e)
    - [GPU计算型实例规格族gn6v](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#gn6v)
    - [FPGA计算型实例规格族f3](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#f3)

    

- 弹性裸金属服务器（神龙）和超级计算集群（SCC）实例规格族群

  - 主售（推荐类型）

    - [GPU计算型弹性裸金属服务器实例规格族ebmgn6e](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmgn6e)
    - [GPU计算型弹性裸金属服务器实例规格族ebmgn6v](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmgn6v)
    - [GPU计算型弹性裸金属服务器实例规格族ebmgn6i](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmgn6i)
    - [计算型弹性裸金属服务器实例规格族ebmc6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmc6)
    - [通用型弹性裸金属服务器实例规格族ebmg6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmg6)
    - [内存型弹性裸金属服务器实例规格族ebmr6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmr6)
    - [高主频计算型弹性裸金属服务器实例规格族ebmhfc6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmhfc6)
    - [高主频通用型弹性裸金属服务器实例规格族ebmhfg6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmhfg6)
    - [高主频内存型弹性裸金属服务器实例规格族ebmhfr6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmhfr6)
    - [高主频型弹性裸金属服务器实例规格族ebmhfg5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmhfg5)
    - [计算型弹性裸金属服务器实例规格族ebmc4](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#ebmc4)
    - [高主频型超级计算集群实例规格族scch5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#scch5)
    - [通用型超级计算集群实例规格族sccg5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#sccg5)
    - [GPU计算型超级计算集群实例规格族sccgn6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#sccgn6)

    

- 共享型x86计算规格族群

  - [突发性能实例规格族t6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#t6)

  - [突发性能实例规格族t5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#t5)

  - [CPU超分型实例规格族v5](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#v5)

  - [共享标准型实例规格族s6](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#s6)

  - [上一代共享型实例规格族xn4](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#xn4-n4-mn4-e4)

  - [上一代共享型实例规格族n4](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#xn4-n4-mn4-e4)

  - [上一代共享型实例规格族mn4](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#xn4-n4-mn4-e4)

  - [上一代共享型实例规格族e4](https://help.aliyun.com/document_detail/25378.html?spm=a2c4g.11186623.6.585.412d59cc4Mxb4U#xn4-n4-mn4-e4)

    

## 通用型实例规格族g6

g6的特点如下：

- 依托神龙架构，将大量虚拟化功能卸载到专用硬件，降低虚拟化开销，提供稳定可预期的超高性能

- I/O优化实例

- 支持ESSD云盘、SSD云盘和高效云盘

  **说明** 不同实例规格族的云盘性能上限不同，单台g6实例最高支持20万IOPS。如果需要更高的存储I/O性能，建议您选用g5se。

  

- 实例存储I/O性能与计算规格对应

- 处理器与内存配比为1:4

- 支持开启或关闭超线程配置

  **说明** ECS实例默认开启超线程配置

- 超高网络PPS收发包能力

  **说明** 不同实例规格族的网络性能上限不同，如果需要更高的网络包转发能力，建议您选用g5ne

  

- 处理器：2.5 GHz主频的Intel ® Xeon ® Platinum 8269CY（Cascade Lake），睿频3.2 GHz，计算性能稳定

- 实例网络性能与计算规格对应

- 支持变配为c6或r6

- 适用场景：

  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 各种类型和规模的企业级应用
  - 网站和应用服务器
  - 游戏服务器
  - 中小型数据库系统、缓存、搜索集群
  - 数据分析和计算
  - 计算集群、依赖内存的数据处理

## 通用型实例规格族g5

g5的特点如下：

- I/O优化实例

- 支持ESSD云盘、SSD云盘和高效云盘

  **说明** 不同实例规格族的云盘性能上限不同，单台g5实例最高支持20万IOPS。如果需要更高的存储I/O性能，建议您选用g5se。

  

- 超高网络PPS收发包能力

  **说明** 不同实例规格族的网络性能上限不同，如果需要更高的网络包转发能力，建议您选用g5ne

  

- 适用场景：

  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 各种类型和规模的企业级应用
  - 中小型数据库系统、缓存、搜索集群
  - 数据分析和计算
  - 计算集群、依赖内存的数据处理

## 存储增强型实例规格族g5se

g5se的特点如下：

- 挂载ESSD云盘时，单实例随机读写性能最高可达100万IOPS，顺序读写性能最高可达32 Gbit/s
- 仅支持通过专有宿主机创建g5se实例
- 适用场景：
  - I/O密集型业务场景，例如中大型OLTP类核心数据库
  - 中大型NoSQL数据库
  - 搜索、实时日志分析
  - 大型企业级商用软件，例如SAP

## 网络增强型实例规格族g5ne

g5ne的特点如下：

- 大幅提升单实例的网络吞吐能力和网络包转发能力，单实例最高支持1000万PPS转发能力
- 仅支持通过专有宿主机创建g5ne实例
- 适用场景：
  - 网络密集型应用场景，例如NFV/SD-WAN、移动互联网、视频弹幕、电信业务转发等
  - 中小型数据库系统、缓存、搜索集群
  - 各种类型和规模的企业级应用
  - 大数据分析和机器学习

## 密集计算型实例规格族ic5

ic5的特点如下：

- 处理器与内存配比为1:1
- 超高网络PPS收发包能力
- 适用场景：
  - Web前端服务器
  - 数据分析、批量计算、视频编码
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 大型多人在线游戏（MMO）前端

## 计算型实例规格族c6

c6的特点如下：

- 依托神龙架构，将大量虚拟化功能卸载到专用硬件，降低虚拟化开销，提供稳定可预期的超高性能

- 支持开启或关闭超线程配置

  **说明** ECS实例默认开启超线程配置

  

- 处理器与内存配比为1:2

- 超高网络PPS收发包能力

- 支持变配为g6或r6

- 适用场景：

  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - Web前端服务器
  - 大型多人在线游戏（MMO）前端
  - 数据分析、批量计算、视频编码
  - 高性能科学和工程应用

## 计算型实例规格族c5

c5的特点如下：

- 处理器与内存配比为1:2
- 超高网络PPS收发包能力
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - Web前端服务器
  - 大型多人在线游戏（MMO）前端
  - 数据分析、批量计算、视频编码
  - 高性能科学和工程应用

## 内存型实例规格族r6

r6的特点如下：

- 依托神龙架构，将大量虚拟化功能卸载到专用硬件，降低虚拟化开销，提供稳定可预期的超高性能
- 超高网络PPS收发包能力
- 支持开启或关闭超线程配置
- 支持变配为g6或c6
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 高性能数据库、内存数据库
  - 数据分析与挖掘、分布式内存缓存
  - Hadoop、Spark集群以及其他企业大内存需求应用

## 内存型实例规格族r5

r5的特点如下：

- 超高网络PPS收发包能力
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 高性能数据库、内存数据库
  - 数据分析与挖掘、分布式内存缓存
  - Hadoop、Spark集群以及其他企业大内存需求应用

## 大数据存储密集型实例规格族d2s

d2s的特点如下：

- 实例配备大容量、高吞吐SATA HDD本地盘，辅以最大35 Gbit/s实例间网络带宽

- 支持在线更换坏盘，如果单块本地盘出现磁盘故障，支持热插拔坏盘，避免导致实例停机。如果物理机存在可用备盘，会进行在线替换；如果无可用备盘，等待坏盘更换后恢复磁盘

  > **说明** 坏盘中的数据不可恢复。

- 适用场景：

  - Hadoop MapReduce、HDFS、Hive、Hbase等大数据计算和存储业务场景
  - Spark内存计算、MLlib等机器学习场景
  - ElasticSearch、Kafka等搜索和日志数据处理场景

## 大数据网络增强型实例规格族d1ne

d1ne的特点如下：

- 实例配备大容量、高吞吐SATA HDD本地盘，辅以最大35 Gbit/s实例间网络带宽
- 适用场景：
  - Hadoop MapReduce、HDFS、Hive、HBase等
  - Spark内存计算、MLlib等
  - ElasticSearch、日志等

## 本地SSD型实例规格族i2

i2的特点如下：

- 支持IPv6
- 仅支持SSD云盘和高效云盘
- 配备高性能（高IOPS、大吞吐、低访问延迟）NVMe SSD本地盘
- 块存储带宽最高可达16GB/s
- 处理器与内存配比为1:8，为高性能数据库等场景设计
- 适用场景：
  - OLTP、高性能关系型数据库
  - NoSQL数据库（如Cassandra、MongoDB、HBase等）
  - Elasticsearch等搜索场景

## 本地SSD型实例规格族i2g

i2g的特点如下：

- 仅支持SSD云盘和高效云盘
- 配备高性能（高IOPS、大吞吐、低访问延迟）NVMe SSD本地盘
- 处理器与内存配比为1:4，为高性能数据库等场景设计
- 适用场景：
  - OLTP、高性能关系型数据库
  - NoSQL数据库（例如Cassandra、MongoDB、HBase等）
  - Elasticsearch等搜索场景

## 高主频计算型实例规格族hfc6

hfc6的特点如下：

- 依托神龙架构，将大量虚拟化功能卸载到专用硬件，降低虚拟化开销，提供稳定可预期的超高性能
- 处理器与内存配比为1:2
- 超高网络PPS收发包能力
- 支持开启或关闭超线程配置
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - Web前端服务器
  - 大型多人在线游戏（MMO）前端
  - 数据分析、批量计算、视频编码
  - 高性能科学和工程应用

## 高主频通用型实例规格族hfg6

hfg6的特点如下：

- 依托神龙架构，将大量虚拟化功能卸载到专用硬件，降低虚拟化开销，提供稳定可预期的超高性能
- 超高网络PPS收发包能力
- 支持开启或关闭超线程配置
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 各种类型和规模的企业级应用
  - 网站和应用服务器
  - 游戏服务器
  - 中小型数据库系统、缓存、搜索集群
  - 数据分析和计算
  - 计算集群、依赖内存的数据处理

## 高主频内存型实例规格族hfr6

hfr6的特点如下：

- 依托神龙架构，将大量虚拟化功能卸载到专用硬件，降低虚拟化开销，提供稳定可预期的超高性能
- 处理器与内存配比为1:8
- 超高网络PPS收发包能力
- 支持开启或关闭超线程配置
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 高性能数据库、内存数据库
  - 数据分析与挖掘、分布式内存缓存
  - Hadoop、Spark集群以及其他企业大内存需求应用

## 通用网络增强型实例规格族sn2ne

sn2ne的特点如下：

- 仅支持SSD云盘和高效云盘
- 超高网络PPS收发包能力
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 各种类型和规模的企业级应用
  - 中小型数据库系统、缓存、搜索集群
  - 数据分析和计算
  - 计算集群、依赖内存的数据处理

## 计算网络增强型实例规格族sn1ne

sn1ne的特点如下：

- 仅支持SSD云盘和高效云盘
- 处理器与内存配比为1:2
- 超高网络PPS收发包能力
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - Web前端服务器
  - 大型多人在线游戏（MMO）前端
  - 数据分析、批量计算、视频编码
  - 高性能科学和工程应用

## 内存增强型实例规格族re4

re4的特点如下：

- 仅支持SSD云盘和高效云盘
- 针对高性能数据库、内存数据库和其他内存密集型企业应用程序进行了优化
- 处理器与内存配比为1:12，高内存资源占比，最大支持1920.0 GiB内存
- ecs.re4.20xlarge和ecs.re4.40xlarge规格已经通过SAP HANA认证
- 适用场景：
  - 高性能数据库、内存型数据库（例如SAP HANA）
  - 内存密集型应用
  - 大数据处理引擎（例如Apache Spark或Presto）

## 内存增强型实例规格族re4e

re4e的特点如下：

- 仅支持SSD云盘和高效云盘
- 针对高性能数据库、内存数据库和其他内存密集型企业应用程序进行了优化
- 处理器与内存配比为1:24，高内存资源占比，最大支持3840.0 GiB内存
- 适用场景：
  - 高性能数据库、内存型数据库（例如SAP HANA）
  - 内存密集型应用
  - 大数据处理引擎（例如Apache Spark或Presto）

## 内存网络增强型实例规格族se1ne

se1ne的特点如下：

- 仅支持SSD云盘和高效云盘
- 处理器与内存配比为1:8
- 超高网络PPS收发包能力
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 高性能数据库、内存数据库
  - 数据分析与挖掘、分布式内存缓存
  - Hadoop、Spark集群以及其他企业大内存需求应用

## 内存型实例规格族se1

se1的特点如下：

- 仅支持SSD云盘和高效云盘
- 处理器与内存配比为1:8
- 适用场景：
  - 高性能数据库、内存数据库
  - 数据分析与挖掘、分布式内存缓存
  - Hadoop、Spark集群以及其他企业大内存需求应用

## 大数据型实例规格族d1

d1的特点如下：

- 仅支持SSD云盘和高效云盘
- 实例配备大容量、高吞吐SATA HDD本地盘，辅以最大17 Gbit/s实例间网络带宽
- 适用场景：
  - Hadoop MapReduce、HDFS、Hive、HBase等
  - Spark内存计算、MLlib等
  - 互联网行业、金融行业等有大数据计算与存储分析需求的行业客户，进行海量数据存储和计算的业务场景
  - ElasticSearch、日志等

## 本地SSD型实例规格族i1

i1的特点如下：

- 仅支持SSD云盘和高效云盘
- 配备高性能（高IOPS、大吞吐、低访问延迟）NVMe SSD本地盘
- 适用场景：
  - OLTP、高性能关系型数据库
  - NoSQL数据库（例如Cassandra、MongoDB等）
  - Elasticsearch等搜索场景

## 高主频计算型实例规格族hfc5

hfc5的特点如下：

- 仅支持SSD云盘和高效云盘
- 处理器与内存配比为1:2
- 适用场景：
  - 高性能Web前端服务器
  - 高性能科学和工程应用
  - MMO游戏、视频编码

## 高主频通用型实例规格族hfg5

hfg5的特点如下：

- 仅支持SSD云盘和高效云盘
- 适用场景：
  - 高性能Web前端服务器
  - 高性能科学和工程应用
  - MMO游戏、视频编码

## 轻量级GPU计算型实例规格族vgn6i

vgn6i的特点如下：

- 仅支持SSD云盘和高效云盘
- 采用NVIDIA T4 GPU计算加速器
- 实例包含分片虚拟化后的虚拟GPU
  - 计算能力支持NVIDIA Tesla T4的1/8、1/4和1/2
  - GPU显存支持2 GB、4 GB和8 GB
- 处理器与内存配比为1:5
- 适用场景：
  - 云游戏的云端实时渲染
  - AR/VR的云端实时渲染
  - AI（DL/ML）推理，适合弹性部署含有AI推理计算应用的互联网业务
  - 深度学习的教学练习环境
  - 深度学习的模型实验环境

## GPU计算型实例规格族gn6i

gn6i的特点如下：

- 支持ESSD云盘（百万IOPS）、SSD云盘和高效云盘
- GPU加速器：T4
  - 创新的Turing架构
  - 单GPU显存16 GB（GPU显存带宽320 GB/s）
  - 单GPU 2560个CUDA Cores
  - 单GPU多达320个Turing Tensor Cores
  - 可变精度Tensor Cores支持65 TFlops FP16、130 INT8 TOPS、260 INT4 TOPS
- 适用场景：
  - AI（DL/ML）推理，适合计算机视觉、语音识别、语音合成、NLP、机器翻译、推荐系统
  - 云游戏云端实时渲染
  - AR/VR的云端实时渲染
  - 重载图形计算或图形工作站
  - GPU加速数据库
  - 高性能计算

## GPU计算型实例规格族gn6e

gn6e的特点如下：

- 采用NVIDIA V100（32 GB NVLink）GPU计算卡
- GPU加速器：V100（SXM2封装）
  - 创新的Volta架构
  - 单GPU显存32 GB HBM2（GPU显存带宽900 GB/s）
  - 单GPU 5120个CUDA Cores
  - 单GPU 640个Tensor Cores
  - 支持6个NVLink链路，每个25 GB/s，总共300 GB/s
- 适用场景：
  - 深度学习，例如图像分类、无人驾驶、语音识别等人工智能算法的训练、推理应用
  - 科学计算，例如计算流体动力学、计算金融学、分子动力学、环境分析等

## GPU计算型实例规格族gn6v

gn6v的特点如下：

- 采用NVIDIA V100 GPU计算卡
- GPU加速器：V100（SXM2封装）
  - 创新的Volta架构
  - 单GPU显存16 GB HBM2（GPU显存带宽900 GB/s）
  - 单GPU 5120个CUDA Cores
  - 单GPU 640个Tensor Cores
  - 支持6个NVLink链路，每个25 GB/s，总共300 GB/s
- 适用场景：
  - 深度学习，例如图像分类、无人驾驶、语音识别等人工智能算法的训练、推理应用
  - 科学计算，例如计算流体动力学、计算金融学、分子动力学、环境分析等

## FPGA计算型实例规格族f3

f3的特点如下：

- 仅支持SSD云盘和高效云盘
- 采用Xilinx 16nm Virtex UltraScale+ 器件VU9P
- 适用场景：
  - 深度学习推理
  - 基因组学研究
  - 数据库加速
  - 图片转码，例如JPEG转WebP
  - 实时视频处理，例如H.265视频压缩

## 轻量级GPU计算型实例规格族vgn5i

vgn5i的特点如下：

- 仅支持SSD云盘和高效云盘
- 采用NVIDIA P4 GPU计算加速器
- 实例包含分片虚拟化后的虚拟GPU
  - 计算能力支持NVIDIA Tesla P4的1/8、1/4、1/2和1:1
  - GPU显存支持1 GB、2 GB、4 GB和8 GB
- 处理器与内存配比为1:3
- 适用场景：
  - 云游戏的云端实时渲染
  - AR/VR的云端实时渲染
  - AI（DL/ML）推理，适合弹性部署含有AI推理计算应用的互联网业务
  - 深度学习的教学练习环境
  - 深度学习的模型实验环境

## GPU计算型实例规格族gn5

gn5的特点如下：

- 仅支持SSD云盘和高效云盘
- 采用NVIDIA P100 GPU计算卡
- 高性能NVMe SSD本地盘
- 适用场景：
  - 深度学习
  - 科学计算，例如计算流体动力学、计算金融学、基因组学研究、环境分析
  - 高性能计算、渲染、多媒体编解码及其他服务器端GPU计算工作负载

## GPU计算型实例规格族gn5i

gn5i的特点如下：

- 仅支持SSD云盘和高效云盘
- 采用NVIDIA P4 GPU计算卡
- 适用场景：
  - 深度学习推理
  - 多媒体编解码等服务器端GPU计算工作负载

## GPU计算型实例规格族gn4

gn4的特点如下：

- 仅支持SSD云盘和高效云盘
- 采用NVIDIA M40 GPU计算卡
- 适用场景：
  - 深度学习
  - 科学计算，例如计算流体动力学、计算金融学、基因组学研究、环境分析
  - 高性能计算、渲染、多媒体编解码及其他服务器端GPU计算工作负载

## GPU可视化计算型实例规格族ga1

ga1的特点如下：

- 仅支持SSD云盘和高效云盘
- 采用AMD S7150 GPU计算卡
- 处理器与内存配比为1:2.5
- 高性能NVMe SSD本地盘
- 适用场景：
  - 渲染、多媒体编解码
  - 机器学习、高性能计算、高性能数据库
  - 其他需要强大并行浮点计算能力的服务器端业务

## FPGA计算型实例规格族f1

f1的特点如下：

- 支持IPv6
- 仅支持SSD云盘和高效云盘
- 采用Intel ® ARRIA ® 10 GX 1150计算卡
- 处理器与内存配比为 1:7.5
- 适用场景：
  - 深度学习推理
  - 基因组学研究
  - 金融分析
  - 图片转码
  - 实时视频处理及安全等计算工作负载

## GPU计算型弹性裸金属服务器实例规格族ebmgn6e

ebmgn6e的特点如下：

- 基于创新X-Dragon（神龙）架构，实现软件定义硬件计算，灵活弹性与强悍性能兼备
- 采用NVIDIA V100（32 GB NVLink） GPU计算卡
- GPU加速器：V100（SXM2封装）
  - 创新的Volta架构
  - 单GPU显存32 GB HBM2（GPU显存带宽900 GB/s）
  - 单GPU 5120个CUDA Cores
  - 单GPU 640个Tensor Cores
  - 单GPU支持6个NVLink链路，每个25 GB/s，总共300 GB/s
- 适用场景：
  - 深度学习，例如图像分类、无人驾驶、语音识别等人工智能算法的训练以及推理应用
  - 科学计算，例如计算流体动力学、计算金融学、分子动力学、环境分析等

## GPU计算型弹性裸金属服务器实例规格族ebmgn6v

ebmgn6v的特点如下：

- 基于创新X-Dragon（神龙）架构，实现软件定义硬件计算，灵活弹性与强悍性能兼备
- 采用NVIDIA V100 GPU计算卡
- GPU加速器：V100（SXM2封装）
  - 创新的Volta架构
  - 单GPU显存16 GB HBM2（GPU显存带宽900 GB/s）
  - 单GPU 5120个CUDA Cores
  - 单GPU 640个Tensor Cores
  - 单GPU支持6个NVLink链路，每个25 GB/s，总共300 GB/s
- 适用场景：
  - 深度学习，例如图像分类、无人驾驶、语音识别等人工智能算法的训练以及推理应用
  - 科学计算，例如计算流体动力学、计算金融学、分子动力学、环境分析等

## GPU计算型弹性裸金属服务器实例规格族ebmgn6i

ebmgn6i的特点如下：

- 基于创新X-Dragon（神龙）架构，实现软件定义硬件计算，灵活弹性与强悍性能兼备
- GPU加速器：T4
  - 创新的Turing架构
  - 单GPU显存16 GB（GPU显存带宽320 GB/s）
  - 单GPU 2560个CUDA Cores
  - 单GPU多达320个Turing Tensor Cores
  - 可变精度Tensor Cores支持65 TFlops FP16、130 INT8 TOPS、260 INT4 TOPS
- 适用场景：
  - AI（DL/ML）推理，适合计算机视觉、语音识别、语音合成、NLP、机器翻译、推荐系统
  - 云游戏云端实时渲染
  - AR/VR的云端实时渲染
  - 重载图形计算或图形工作站
  - GPU加速数据库
  - 高性能计算

## 计算型弹性裸金属服务器实例规格族ebmc6

ebmc6的特点如下：

- 处理器与内存配比为1:1.8
- 高网络性能，600万PPS网络收发包能力
- 仅支持专有网络VPC
- 提供专属硬件资源和物理隔离
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 视频编解码、渲染等
  - 大型多人在线游戏（MMO）前端
  - 高性能科学和工程应用

## 通用型弹性裸金属服务器实例规格族ebmg6

ebmg6的特点如下：

- 处理器与内存配比为1:3.7
- 高网络性能，600万PPS网络收发包能力
- 仅支持专有网络VPC
- 提供专属硬件资源和物理隔离
- 适用场景：
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 视频编解码、渲染等
  - 中大型企业等重量级数据库应用
  - 计算集群、依赖内存的数据处理
  - 数据分析和计算

## 内存型弹性裸金属服务器实例规格族ebmr6

ebmr6的特点如下：

- 处理器与内存配比为1:7.4
- 适用场景：
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 高性能数据库、内存数据库
  - 数据分析与挖掘、分布式内存缓存
  - Hadoop、Spark集群以及其他企业大内存需求应用

## 高主频计算型弹性裸金属服务器实例规格族ebmhfc6

ebmhfc6的特点如下：

- 处理器与内存配比为1:2.4
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 视频编解码、渲染等

## 高主频通用型弹性裸金属服务器实例规格族ebmhfg6

ebmhfg6的特点如下：

- 处理器与内存配比为1:4.8
- 适用场景：
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 中大型企业等重量级数据库应用
  - 视频编解码、渲染等

## 高主频内存型弹性裸金属服务器实例规格族ebmhfr6

ebmhfr6的特点如下：

- 处理器与内存配比为1:9.6
- 适用场景：
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 高性能数据库、内存数据库
  - 数据分析与挖掘、分布式内存缓存
  - Hadoop、Spark集群以及其他企业大内存需求应用

## 高主频型弹性裸金属服务器实例规格族ebmhfg5

ebmhfg5的特点如下：

- 仅支持SSD云盘和高效云盘

- 高网络性能，200万PPS网络收发包能力

- 默认不宕机迁移

  您可以调用API[ModifyInstanceMaintenanceAttributes](https://help.aliyun.com/document_detail/150089.html#doc-api-Ecs-ModifyInstanceMaintenanceAttributes)修改维护动作，将**ActionOnMaintenance**设置为AutoRedeploy即可启用宕机迁移。

- 支持Intel ® SGX加密计算

- 适用场景：

  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 游戏和金融等高性能应用
  - 高性能Web服务器
  - 高性能数据库等企业级应用

## 计算型弹性裸金属服务器实例规格族ebmc4

ebmc4的特点如下：

- 仅支持SSD云盘和高效云盘
- 处理器与内存配比为1:2
- 高网络性能，400万PPS网络收发包能力
- 适用场景：
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 中大型企业等重量级数据库应用
  - 视频编码

## 高主频型超级计算集群实例规格族scch5

scch5的特点如下：

- 仅支持SSD云盘和高效云盘
- 同时支持RoCE网络和VPC网络，其中RoCE网络专用于RDMA通信
- 处理器与内存配比：1:3
- 适用场景：
  - 大规模机器学习训练
  - 大规模高性能科学计算和仿真计算
  - 大规模数据分析、批量计算、视频编码

## 通用型超级计算集群实例规格族sccg5

sccg5的特点如下：

- 仅支持SSD云盘和高效云盘
- 同时支持RoCE网络和VPC网络，其中RoCE网络专用于RDMA通信
- 具备弹性裸金属服务器的所有特性
- 适用场景：
  - 大规模机器学习训练
  - 大规模高性能科学计算和仿真计算
  - 大规模数据分析、批量计算、视频编码

## GPU计算型超级计算集群实例规格族sccgn6

sccgn6的特点如下：

- 存储支持：
  - 支持ESSD云盘、SSD云盘和高效云盘
  - 支持高性能并行文件系统CPFS
- 网络互连：
  - 支持专有网络VPC
  - 支持RoCE V2网络，用于低延迟的RDMA通信
- GPU加速器：V100（SXM2封装）
  - 创新的Volta架构
  - GPU显存16 GB HBM2
  - CUDA Cores 5120
  - Tensor Cores 640
  - GPU显存带宽900 GB/s
  - 支持6个NVLink链路，每个25 GB/s，总共300 GB/s
- 适用场景：
  - 超大规模机器学习集群训练场景
  - 大规模高性能科学计算和仿真计算
  - 大规模数据分析、批量计算、视频编码

## 计算网络增强型弹性裸金属服务器实例规格族ebmc5s

ebmc5s的特点如下：

- 处理器与内存配比为1:2
- 高网络性能，450万PPS网络收发包能力
- 适用场景：
  - 高网络包收发场景，例如视频弹幕、电信业务转发等
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 视频编解码、渲染等

## 通用网络增强型弹性裸金属服务器实例规格族ebmg5s

ebmg5s的特点如下：

- 高网络性能，450万PPS网络收发包能力
- 适用场景：
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 中大型企业等重量级数据库应用
  - 视频编码

## 内存网络增强型弹性裸金属服务器实例规格族ebmr5s

ebmr5s的特点如下：

- 处理器与内存配比为1:8
- 高网络性能，450万PPS网络收发包能力
- 适用场景：
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 高性能数据库、内存数据库
  - 数据分析与挖掘、分布式内存缓存
  - Hadoop、Spark集群以及其他企业大内存需求应用

## 通用型弹性裸金属服务器实例规格族ebmg5

ebmg5的特点如下：

- 仅支持SSD云盘和高效云盘
- 高网络性能，400万PPS网络收发包能力
- 适用场景：
  - 需要直接访问物理资源，或者需要License绑定硬件等要求的工作负载
  - 第三方虚拟化（包括但不限于Xen、KVM等）、AnyStack（包括但不限于OpenStack、ZStack等）
  - 容器（包括不限于Docker、Clear Container、Pouch等）
  - 中大型企业等重量级数据库应用
  - 视频编码

## 突发性能实例规格族t6

t6的特点如下：

- 相比上一代突发性能实例规格族t5，性价比进一步提升
- 网络带宽最高可突发至6 Gbit/s
- 搭配DDR4内存
- vCPU持续提供基准性能，可突然提速，但受到CPU积分的限制
- 适用场景：
  - Web应用服务器
  - 轻负载应用、微服务
  - 开发测试压测服务应用

## 突发性能实例规格族t5

t5的特点如下：

- 搭配DDR4内存
- vCPU持续提供基准性能，可突然提速，但受到CPU积分的限制
- 计算、内存和网络资源的平衡
- 仅支持专有网络VPC
- 适用场景：
  - Web应用服务器
  - 轻负载应用、微服务
  - 开发测试压测服务应用

## CPU超分型实例规格族v5

v5的特点如下：

- 仅支持通过专有宿主机创建v5实例

- 适用场景：

  - 从线下虚拟化环境迁移至阿里云

  - 中低CPU负载或突发CPU负载业务

    

## 共享标准型实例规格族s6

s6的特点如下：

- 相比上一代共享型实例规格族，性价比提升
- 搭配DDR4内存
- 适用场景：
  - 中小型网站和Web应用程序
  - 开发环境、构建服务器、代码存储库、微服务、测试和暂存环境等
  - 轻量级数据库、缓存
  - 轻量级企业应用、综合应用服务

## 上一代共享型实例规格族

xn4、n4、mn4和e4的特点如下：

- 搭配DDR4内存

  

| 规格族 | 特点           | vCPU : 内存 | 适用场景                                                     |
| :----- | :------------- | :---------- | :----------------------------------------------------------- |
| xn4    | 共享基本型实例 | 1:1         | Web应用前端机；轻负载应用、微服务；开发测试压测服务应用      |
| n4     | 共享计算型实例 | 1:2         | 网站和Web应用程序；开发环境、构建服务器、代码存储库、微服务、测试和暂存环境；轻量级企业应用 |
| mn4    | 共享通用型实例 | 1:4         | 网站和Web应用程序；轻量级数据库、缓存；综合应用，轻量级企业服务 |
| e4     | 共享内存型实例 | 1:8         | 大内存应用；轻量级数据库、缓存                               |

## 实例规格指标说明

| 指标名称       | 说明                                                         |
| :------------- | :----------------------------------------------------------- |
| 本地存储       | 本地存储，或者数据缓存盘，是指挂载在云服务器ECS所在物理机（宿主机）上的本地磁盘，是一种临时块存储。使用二进制单位GiB。在释放实例计算资源、宕机迁移等情况下，本地存储上的数据会丢失。 |
| 网络带宽能力   | 网络带宽能力指单向能达到的最大能力，出方向和入方向单独计算。 |
| 网络收发包能力 | 网络收发包能力指出方向和入方向相加能达到的最大能力。         |
| 多队列         | 主网卡支持的最大网卡队列数。除弹性裸金属服务器（神龙）实例规格外，辅助网卡支持的最大网卡队列数与主网卡一致。 |
| 弹性网卡       | vCPU核数不小于2的企业级实例规格支持弹性网卡。vCPU核数不小于4的共享型实例规格支持弹性网卡。 |

**具体选择参数见:**<https://help.aliyun.com/document_detail/108490.html?spm=a2c4g.11186623.6.587.19506f0fZeZC3l>

------------
