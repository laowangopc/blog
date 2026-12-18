---
title: "hexo命令"
slug: "hexo"
date: "2020-03-24T18:03:24.965Z"
updated: "2026-12-18T02:32:44.596Z"
categories: ["前端"]
tags: []
---
dpkg -l

npm -qa（查询所有）|grep （结果中查询）包名 dpkg -P -force-all keystone 完全卸载

npm -e -nodeps

yum remove 包

 sudo apt-get remove keystone 删除不被依赖的包

Ubuntu：dpkg

CentOS：yum,npm

卸载 yum erame nginx -y

		rpm -e 名称

查询：rpm -ql nginx

source--->public--->本地git仓库--->远程git仓库

npm install -g cnpm --registry=https://registry.npm.taobao.org

cnpm install -g hexo -cli

mkdir blog    cd blog   pwd 

sudo hexo init

ls -l 

hexo s = hexo server

cnpm install --save hexo-deployer -git

vim config.yml

type:git   repo:地址    branch:master

shift+;

hexo clean/generate/server/deploy

hexo g -d 

git clone https://github.com/litten/hexo-theme-yilia.git themes/yilia

hexo new  "My post"

退出 ESC：wq 

Shift+insert/Ctrl+insert

--safe安全模式

hexo n page tags 标签页（categories 分类）

-----

SEO:从首页三次点击可以到达任何页面

cnpm run buid:清理+生成+再压缩（gulp build)

touch、  git add、 git commit -m'描述'

ECS服务器：

> S：目录（存放HTML，Nginx配置文件中网站根目录），建立git仓库
>
> C：git（hook同步）

figure pre 预格式化文本，只能包含文本或行内元素

Ctrl+alt+delete

{% raw %}        {% endraw %}

\>子元素选择器

+相邻兄弟选择器

line-height行间距

#标题     

段落换行：两个以上空格加回车

\*斜体\*    \*\*粗体\*\*    \*\*\*粗斜体\*\**

分割线----

删除线~~

下划线\<u>

脚注\[^文本]

列表：有序1. 无序*

区块：>  嵌套>>   >>>     列表中的区块tab缩进

代码块： 一行\`     多行\`\`\`  \`\`\`      

链接[]\()      <>

高级链接：变量代替   [名称]\[变量]      [变量]：地址

图片：![alt属性文本]\(地址)

表格：|分割单元格    -分割表头和其他行      对齐：   :---左对齐    ---:右对齐     :---:居中

另外支持：\<kbd>    \<b>    \<i>    \<em>    \<sup>     \<sub>    \  

公式：$$   (Txt格式)

------

## config.yml

canvas_nest   three_waves   canvas_lines     canvas_sphere    canvas_ribbon

blockquote  codeblock    includecode    

引用文章：post_path   post_link  

引用资源：asset_path   asset_link     asset_img

Swig标签：raw

模板：partial(layout)载入其他模板文件

fragment_cache局部缓存（id，function（））

时间与日期：date(date,[format])    date_xml   time   full_date

helpers:

>url-for：根路径
>
>relative-url:to路径
>
>gravatar:头像URL
>
>full-url-for：根路径+域名

条件函数：

> is_current地址是否当前页面地址
>
> is_home   is_post
>
> is_page    is_archive
>
> is_year    is_month
>
> is_category
>
> is_tag

Linux:LF,CRLF     Mac:CR--->LF

字符串处理的函数：

>trim
>
>strip_html 清除Html标签
>
>titlecase    转化为正确的Titlecase
>
>markdown   
>
>render  解析字符串
>
>word_wrap
>
>truncate   移除超出长度的字符串

列表：

>list_categories
>
>>orderby   order
>>
>>show_count
>>
>>depth:显示分类级别0，-1，1
>>
>>transform改变分类名称显示方法
>>
>>> transform(str){
>>>
>>> 	return str.XXX();
>>>
>>> }
>
>list_tags
>
>>amount显示标签数量（0无限制）
>
>list_archives
>
>> type:yearly/monthly
>
>list_posts
>
>tagcloud设置tags样式

其他：

paginator：分页链接

> prev_text    next_text   prev_next
>
> end_size      mid_size

>class：表单class
>
>text：提示文字           ——>search_form     Google搜索框
>
>button：字符串

> delimiter：千分符
>
> separator：标点			——>    number_format  
>
> precision：精度

meta_generator

open_graph   插入open graph资源

>title:
>
>type:默认blog
>
>url:
>
>image:
>
>site_name:
>
>description

toc(page_content)    解析内容中标题标签并插入目录

>max_depth
>
>min_depth
>
>list_number显示编号

------
